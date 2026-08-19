import {
  ALL_ITEMS, RECORDS, VIEWS, ACTIONS, SETTINGS, REPORTS, PEOPLE, MODULES, SYNONYMS,
  type Item, type Group,
} from '../data/catalog';

/* ========================================================================
   Query shape — read the string, never the person.
   The mindset is a property of the moment, so the trigger must be too.
   ====================================================================== */

export type Shape = 'empty' | 'short' | 'id' | 'identifier' | 'number' | 'verb' | 'question' | 'capability' | 'text' | 'long';
export type Mindset = 'M1' | 'M2' | 'M3' | 'M4';

const ID_PREFIXES = ['INC', 'SR', 'TA', 'PRJ', 'CHG', 'AST', 'CI', 'PO', 'CON', 'PCH', 'PDR', 'APT', 'APD', 'CVE', 'CWE', 'KB', 'VCAT'];
const ID_RE = new RegExp(`\\b(${ID_PREFIXES.join('|')})-?(\\d{2,})\\b`, 'i');
const IP_RE = /\b\d{1,3}(\.\d{1,3}){3}\b/;
const EMAIL_RE = /\b[\w.+-]+@[\w-]+\.[\w.]+\b/;
const HOST_RE = /\b[A-Z0-9]+-[A-Z0-9]{4,}\b/i;
const VERBS = ['create', 'add', 'new', 'make', 'raise', 'log', 'assign', 'close', 'resolve', 'approve', 'delete', 'archive', 'scan', 'import', 'export'];
const QUESTION = ['how', 'what', 'why', 'where', 'when', 'who', 'can i', 'do i'];

export function detectShape(q: string): Shape {
  const s = q.trim();
  if (!s) return 'empty';
  if (s.length < 2) return 'short';
  if (s.length > 120) return 'long';
  if (ID_RE.test(s)) return 'id';
  if (IP_RE.test(s) || EMAIL_RE.test(s) || HOST_RE.test(s)) return 'identifier';
  if (/^\d{1,6}$/.test(s)) return 'number';
  const low = s.toLowerCase();
  if (VERBS.some((v) => low.startsWith(v + ' ') || low === v)) return 'verb';
  if (QUESTION.some((w) => low.startsWith(w))) return 'question';
  if (/\b(management|module|capability|does it|show me)\b/.test(low)) return 'capability';
  return 'text';
}

export function mindsetFor(shape: Shape): Mindset {
  switch (shape) {
    case 'empty': case 'short': return 'M1';
    case 'id': case 'identifier': case 'number': return 'M3';
    case 'capability': return 'M4';
    default: return 'M2';
  }
}

/* ========================================================================
   Matching — subsequence scoring, the fzf/Sublime lineage.
   ====================================================================== */

const WORD_SPLIT = /[\s\-_/·.@,()]+/;

function subsequenceScore(needle: string, hay: string): number {
  const n = needle.toLowerCase();
  const h = hay.toLowerCase();
  if (!n || !h) return 0;

  if (h === n) return 1000;
  if (h.startsWith(n)) return 700 + Math.max(0, 60 - h.length);

  const words = h.split(WORD_SPLIT).filter(Boolean);
  if (words.includes(n)) return 640;
  if (n.length >= 3 && words.some((w) => w.startsWith(n))) return 520 + Math.max(0, 40 - h.length);
  if (n.length >= 4 && h.includes(n)) return 380 + Math.max(0, 30 - h.length);

  /* Subsequence is the last resort and deliberately hard to satisfy.
     Short needles match almost anything ("jam" inside jerry@motadata.com),
     so require length, density, and a word-boundary start. */
  if (n.length < 5) return 0;

  let hi = 0, score = 0, streak = 0, first = -1;
  for (let i = 0; i < n.length; i++) {
    let found = -1;
    for (let j = hi; j < h.length; j++) if (h[j] === n[i]) { found = j; break; }
    if (found === -1) return 0;
    if (first === -1) {
      first = found;
      const atBoundary = found === 0 || WORD_SPLIT.test(h[found - 1]);
      if (!atBoundary) return 0;
    }
    const boundary = found === 0 || WORD_SPLIT.test(h[found - 1]);
    score += 10 + (boundary ? 14 : 0) + (found === hi ? streak * 8 : 0);
    streak = found === hi ? streak + 1 : 0;
    hi = found + 1;
  }
  const span = hi - first;
  if (span > n.length * 2.2) return 0;      // too scattered to be intentional
  return Math.min(340, score);
}

/** Below this, a match is noise rather than a result. */
const MIN_SCORE = 300;

/* Weight travels with the field, not with an array index — filtering empties
   out of a positional list silently re-weights everything after the gap. */
function haystacks(it: Item): { s: string; w: number }[] {
  const out: { s: string; w: number }[] = [{ s: it.title, w: 1 }];
  if (it.ref) out.push({ s: it.ref, w: 1 });
  if (it.desc) out.push({ s: it.desc, w: 0.9 });
  if (it.parent) out.push({ s: it.parent, w: 0.8 });
  // Keywords are aliases, not names — an exact alias hit must not outrank
  // a real title match on the object the user was actually naming.
  (it.keywords ?? []).forEach((k) => out.push({ s: k, w: 0.68 }));
  return out;
}

function scoreItem(it: Item, terms: string[]): number {
  const hs = haystacks(it);
  const words = terms.filter((t) => !t.includes(' '));
  let best = 0, hits = 0;

  for (const t of terms) {
    let sub = 0;
    hs.forEach(({ s, w }) => { sub = Math.max(sub, subsequenceScore(t, s) * w); });
    if (sub > 0 && !t.includes(' ')) hits++;
    best = Math.max(best, sub);
  }

  /* Coverage matters as much as peak. "stop people installing software"
     hits Prohibited Software Rule on three words and a ticket on one —
     the rule is the answer even though both peak on the same term. */
  const coverage = words.length ? hits / words.length : 1;
  return best * (0.6 + 0.4 * coverage);
}

/** Expand a query through the vocabulary map. Returns the rescue, if any. */
export function expand(q: string, useSynonyms = true): { terms: string[]; rescued?: { from: string; to: string } } {
  const raw = q.trim().toLowerCase();
  const terms = [raw, ...raw.split(/\s+/).filter((w) => w.length > 1)];
  let rescued: { from: string; to: string } | undefined;
  if (useSynonyms) {
    for (const [from, tos] of Object.entries(SYNONYMS)) {
      if (raw === from || raw.split(/\s+/).includes(from)) {
        tos.forEach((t) => terms.push(t));
        if (!rescued) rescued = { from, to: tos[0] };
      }
    }
  }
  return { terms: [...new Set(terms)], rescued };
}

/* ========================================================================
   Grouping
   ====================================================================== */

export interface ResultGroup {
  key: Group;
  label: string;
  items: Item[];
  total: number;
  /** module to hand off to via "See all N in …" */
  handoff?: string;
}

const GROUP_OF: Record<string, Group> = {
  view: 'views', action: 'actions', setting: 'settings',
  report: 'reports', person: 'people', module: 'navigate', knowledge: 'knowledge',
};

function groupOf(it: Item): Group {
  return GROUP_OF[it.kind] ?? 'records';
}

const LABEL: Record<Group, string> = {
  jump: 'Jump to', views: 'Views & Queues', records: 'Records', actions: 'Actions',
  people: 'People', reports: 'Reports & Dashboards', knowledge: 'Knowledge',
  settings: 'Settings', navigate: 'Go to', ask: 'Ask',
};

/** v2 default order — Views leads (U-2), Reports promoted (U-4). */
const BASE_ORDER: Group[] = ['jump', 'views', 'records', 'actions', 'people', 'reports', 'knowledge', 'settings', 'navigate'];

function reorderFor(shape: Shape): Group[] {
  const o = [...BASE_ORDER];
  const lift = (g: Group) => { const i = o.indexOf(g); if (i > 0) o.splice(0, 0, o.splice(i, 1)[0]); };
  if (shape === 'verb') lift('actions');
  if (shape === 'identifier' || shape === 'id') lift('records');
  if (shape === 'question') { lift('settings'); lift('knowledge'); }
  if (shape === 'capability') { lift('settings'); lift('navigate'); }
  return o;
}

/* ========================================================================
   Zero-result cause — five failures that look identical to the user
   ====================================================================== */

export type ZeroCause = 'none' | 'z1-absent' | 'z2-notindexed' | 'z4-permission' | 'z5-typing';

export interface Env {
  /** Search Preference → Conversation indexing. Ships OFF. */
  notesIndexed: boolean;
  aiAvailable: boolean;
  indexAvailable: boolean;
  /** counts in the corpus map — expensive, so v2 defaults them off */
  corpusCounts: boolean;
  emptyTenant: boolean;
  /** how many modules the fan-out actually reached */
  fanOut: number;
  totalModules: number;
  sessions: number;
}

export const DEFAULT_ENV: Env = {
  notesIndexed: false, aiAvailable: true, indexAvailable: true,
  corpusCounts: false, emptyTenant: false, fanOut: 8, totalModules: 30, sessions: 4,
};

export interface SearchResult {
  query: string;
  shape: Shape;
  mindset: Mindset;
  groups: ResultGroup[];
  best?: Item;
  rescued?: { from: string; to: string };
  zero: ZeroCause;
  ambiguous?: Item[];
  matchedField?: string;
  total: number;
}

const CORPUS: Item[] = ALL_ITEMS;

export function search(query: string, env: Env): SearchResult {
  const q = query.trim();
  const shape = detectShape(q);
  const mindset = mindsetFor(shape);
  const empty = (zero: ZeroCause): SearchResult =>
    ({ query: q, shape, mindset, groups: [], zero, total: 0 });

  if (shape === 'empty' || shape === 'short') return empty('z5-typing');

  /* Z-4 — a Scope-trimmed record. Looks exactly like absence, on purpose. */
  const hidden = RECORDS.find((r) => r.restricted && r.ref && q.toUpperCase().includes(r.ref));
  if (hidden) return empty('z4-permission');

  /* Synonyms always expand retrieval — they are equivalences, not corrections.
     The *banner* is what's conditional: announce the mapping only when the
     user's own word found nothing confident on its own. That way "ticket"
     explains itself, while "virtual agent" is never rescued into "technician". */
  const literalTerms = expand(q, false).terms;
  const wider = expand(q, true);
  const terms = wider.terms;

  /* Exact ID → hard jump, never ranked */
  let best: Item | undefined;
  const idm = q.match(ID_RE);
  if (idm) {
    const ref = `${idm[1].toUpperCase()}-${idm[2]}`;
    best = CORPUS.find((i) => i.ref?.toUpperCase() === ref && !i.restricted);
  }

  /* Identifier → say which field matched */
  let matchedField: string | undefined;
  if (!best && shape === 'identifier') {
    const hit = RECORDS.find((r) => !r.restricted && [r.title, r.extra].some((f) => f && f.toLowerCase() === q.toLowerCase()));
    if (hit) { best = hit; matchedField = IP_RE.test(q) ? 'IP address' : EMAIL_RE.test(q) ? 'email' : 'host name'; }
    if (!best) {
      const person = PEOPLE.find((p) => p.desc?.toLowerCase() === q.toLowerCase());
      if (person) { best = person; matchedField = 'email'; }
    }
  }

  /* Bare number → disambiguate across types, never guess */
  let ambiguous: Item[] | undefined;
  if (shape === 'number') {
    ambiguous = CORPUS.filter((i) => i.ref && new RegExp(`-${q}$`).test(i.ref) && !i.restricted);
    if (!ambiguous.length) ambiguous = undefined;
  }

  /* Score everything else */
  const scored = CORPUS
    .filter((i) => !i.restricted && i.id !== best?.id)
    .map((i) => ({ i, s: scoreItem(i, terms) }))
    .filter((x) => x.s >= MIN_SCORE)
    .sort((a, b) => b.s - a.s);

  const byGroup = new Map<Group, Item[]>();
  scored.forEach(({ i }) => {
    const g = groupOf(i);
    if (!byGroup.has(g)) byGroup.set(g, []);
    byGroup.get(g)!.push(i);
  });

  /* Announce the vocabulary mapping only when the mapping is what produced
     the answer — i.e. the top result is invisible to the user's own words.
     "ticket" earns the banner because Requests came from the synonym;
     "virtual agent" does not, because it matched literally. */
  const rescued = wider.rescued
    && scored.length > 0
    && scoreItem(scored[0].i, literalTerms) < MIN_SCORE
    ? wider.rescued : undefined;

  /* Whichever group holds the single best answer leads. A capability query
     whose top hit is a settings page should not open with records. */
  const order = reorderFor(shape);
  // An explicit query-shape rule outranks a score-derived one: a capability
  // sweep opens with the module, not with one of its settings pages.
  if (scored.length && shape !== 'capability' && shape !== 'question') {
    const top = groupOf(scored[0].i);
    const at = order.indexOf(top);
    if (at > 0) order.splice(0, 0, order.splice(at, 1)[0]);
  }
  const groups: ResultGroup[] = [];
  if (best) groups.push({ key: 'jump', label: LABEL.jump, items: [best], total: 1 });
  order.forEach((g) => {
    if (g === 'jump') return;
    const items = byGroup.get(g);
    if (!items?.length) return;
    groups.push({
      key: g, label: LABEL[g], items: items.slice(0, 5), total: items.length,
      handoff: g === 'records' ? moduleFor(items[0]) : undefined,
    });
  });

  const total = scored.length + (best ? 1 : 0);

  if (!total && !ambiguous) {
    const wordy = q.split(/\s+/).length >= 2;
    if (!env.notesIndexed && wordy) return { ...empty('z2-notindexed'), rescued };
    return { ...empty('z1-absent'), rescued };
  }

  return { query: q, shape, mindset, groups, best, rescued, zero: 'none', ambiguous, matchedField, total };
}

function moduleFor(it: Item): string {
  const map: Record<string, string> = {
    request: 'Requests', task: 'My Tasks', asset: 'Hardware Assets', ci: 'CMDB',
    patch: 'Patches', cve: 'Detected CVEs', project: 'Projects', purchase: 'Purchases',
  };
  return map[it.kind] ?? 'Requests';
}

/* ========================================================================
   Frecency — Firefox's algorithm, retuned for ITSM.
   Visits are weighted by KIND of interaction, not counted equally: a
   deliberate open outranks a passive render ~10x. Half-life is 3 days here,
   not 30 — a ticket's relevance decays in days.
   ====================================================================== */

export type VisitKind = 'render' | 'click' | 'open' | 'engaged';
const WEIGHT: Record<VisitKind, number> = { render: 20, click: 50, open: 100, engaged: 200 };
const HALF_LIFE_MS = 3 * 24 * 60 * 60 * 1000;
const LAMBDA = Math.LN2 / HALF_LIFE_MS;

interface Visit { t: number; k: VisitKind }
const VISITS = new Map<string, Visit[]>();

export function recordVisit(id: string, k: VisitKind = 'open') {
  const list = VISITS.get(id) ?? [];
  list.push({ t: Date.now(), k });
  VISITS.set(id, list.slice(-10));
}

export function frecency(id: string, now = Date.now()): number {
  const list = VISITS.get(id);
  if (!list?.length) return 0;
  const sum = list.reduce((acc, v) => acc + WEIGHT[v.k] * Math.exp(-LAMBDA * (now - v.t)), 0);
  return (sum / list.length) * list.length;
}

export function recents(limit = 6): Item[] {
  return [...VISITS.keys()]
    .map((id) => ({ id, f: frecency(id) }))
    .sort((a, b) => b.f - a.f)
    .slice(0, limit)
    .map(({ id }) => CORPUS.find((i) => i.id === id))
    .filter((i): i is Item => Boolean(i) && !i!.restricted);
}

/** Seed so the prototype opens like a returning user's palette. */
export function seedRecents() {
  if (VISITS.size) return;
  const now = Date.now();
  const seed: [string, VisitKind, number][] = [
    ['r1', 'engaged', 2 * 60 * 1000],
    ['a1', 'open', 60 * 60 * 1000],
    ['s32', 'open', 4 * 60 * 60 * 1000],
    ['j1', 'click', 26 * 60 * 60 * 1000],
    ['v1', 'open', 3 * 60 * 60 * 1000],
    ['s2', 'render', 50 * 60 * 60 * 1000],
  ];
  seed.forEach(([id, k, ago]) => VISITS.set(id, [{ t: now - ago, k }]));
}

/* --------------------------------------------------------------- helpers */

export const QUEUES = VIEWS.filter((v) =>
  ['w1', 'w3', 'w8', 'w17', 'w10', 'w9'].includes(v.id));

export const QUICK_ACTIONS = ACTIONS.filter((a) =>
  ['ac1', 'ac2', 'ac6', 'ac14', 'ac15'].includes(a.id));

export const CORPUS_MAP: { label: string; count: number; kind: string }[] = [
  { label: 'Requests', count: 98, kind: 'request' },
  { label: 'Assets', count: 13, kind: 'asset' },
  { label: 'CIs', count: 7, kind: 'ci' },
  { label: 'Patches', count: 27, kind: 'patch' },
  { label: 'CVEs', count: 329, kind: 'cve' },
  { label: 'Knowledge', count: 5, kind: 'knowledge' },
  { label: 'Projects', count: 7, kind: 'project' },
  { label: 'Reports', count: 105, kind: 'report' },
  { label: 'People', count: 19, kind: 'person' },
  { label: 'Settings', count: 290, kind: 'setting' },
];

export const EXAMPLES = [
  'overdue tickets',
  'how do I configure an SLA',
  'add a technician',
];

export { MODULES, SETTINGS, REPORTS, PEOPLE, ACTIONS, VIEWS, RECORDS };
export type { Item };
