import { useEffect, useState } from 'react';
import {
  Search, Sparkles, Plus, Calendar, Bell, Download, Settings, Keyboard, LayoutGrid,
  Ticket, Users, RefreshCcw, Upload, Monitor, ShieldAlert, Package, Boxes, FolderKanban,
  Lightbulb, FileBarChart, UserCheck, ListChecks, UsersRound, SlidersHorizontal, ChevronDown,
} from 'lucide-react';
import { GlobalSearch } from './components/GlobalSearch';
import { DEFAULT_ENV, RECORDS, type Env } from './lib/engine';
import { Dot, IdPill, Kbd, Avatar, CountBadge } from './components/ui';

const RAIL = [
  LayoutGrid, Ticket, Users, RefreshCcw, Upload, Monitor, Boxes, ShieldAlert,
  Package, Package, FolderKanban, Lightbulb, FileBarChart, UserCheck, ListChecks, UsersRound,
];

/* States you cannot reach by typing — the inspector forces them. */
const PRESETS: { label: string; q?: string; patch?: Partial<Env>; note: string }[] = [
  { label: 'M1 · Empty state (returning)', q: '', patch: { sessions: 4 }, note: 'Five bands, resume → act → create → explore → ask' },
  { label: 'M1 · First run', q: '', patch: { sessions: 1 }, note: 'No recents band at all — absent, not empty' },
  { label: 'M1 · Veteran, session 6+', q: '', patch: { sessions: 8 }, note: 'Furniture recedes; corpus map collapses' },
  { label: 'M1 · Empty tenant', q: '', patch: { emptyTenant: true }, note: 'Names without counts + the action that fills it' },
  { label: 'M3 · Exact ID', q: 'INC-208', note: 'Best-bet card, inline actions, per-record tabs' },
  { label: 'M3 · Identifier', q: 'DESKTOP-5JPPI6F', note: 'Says which field matched' },
  { label: 'M3 · Ambiguous number', q: '208', note: 'Did you mean — one row per candidate type' },
  { label: 'M2 · Vocabulary rescue', q: 'ticket', note: 'Honest relabel + escape back to the literal' },
  { label: 'M2 · Structured suggestion', q: 'overdue', note: 'Real field names: Overdue, Request Due In, OLA Violated' },
  { label: 'M2 · Capability match', q: 'stop people installing software', note: 'Matched on the description, not the name' },
  { label: 'M2 · Question', q: 'how do I set up escalation', note: 'Settings + setup guide + knowledge' },
  { label: 'M4 · Capability sweep', q: 'change management', note: 'Module + settings + reports + actions in one answer' },
  { label: 'M4 · Multi-table', q: 'defender', note: 'Patch spans 12+ OS tables — sub-type in the row' },
  { label: 'Licence-gated', q: 'virtual agent', note: 'Shown, marked, explained — a commercial boundary' },
  { label: 'Z-1 · Genuinely absent', q: 'claim mileage expenses', note: 'Door 1 offer — retrieval genuinely has nothing' },
  { label: 'Z-2 · Not indexed here', q: 'printer jam', patch: { notesIndexed: false }, note: 'The riskiest state in the design' },
  { label: 'Z-4 · Permission trim', q: 'INC-4501', note: 'Bare "No results." No rescue, no AI' },
  { label: 'AI unavailable', q: 'claim mileage expenses', patch: { aiAvailable: false }, note: 'Degrade to retrieval, never a provider error' },
  { label: 'Index unavailable', q: 'laptop', patch: { indexAvailable: false }, note: 'Palette degrades to a launcher' },
  { label: 'Corpus counts ON', q: '', patch: { corpusCounts: true }, note: 'The ~16-calls-on-open variant' },
];

export default function App() {
  const [open, setOpen] = useState(false);
  const [env, setEnv] = useState<Env>(DEFAULT_ENV);
  const [seed, setSeed] = useState<string | undefined>();
  const [panel, setPanel] = useState(true);

  /* ⌘K works from anywhere, including inside inputs and when the user has
     switched product shortcuts off — it is navigation, not a power feature.
     "/" opens too, but only when focus is not in a field (R-17.34). */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      const typing = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault(); setSeed(undefined); setOpen((o) => !o);
      } else if (e.key === '/' && !typing && !open) {
        e.preventDefault(); setSeed(undefined); setOpen(true);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const runPreset = (p: typeof PRESETS[number]) => {
    setEnv({ ...DEFAULT_ENV, ...p.patch });
    setSeed(p.q);
    setOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-[#F7F9FC]">
      {/* ---- 54px icon rail ---- */}
      <nav className="flex w-[54px] flex-shrink-0 flex-col items-center gap-0.5 border-r border-[#E5E7EB] bg-white py-2">
        {RAIL.map((I, i) => (
          <button key={i}
            className={`flex size-9 items-center justify-center rounded transition-colors ${
              i === 1 ? 'bg-[#EBF5FF] text-[#3D8BD0]' : 'text-[#7B8FA5] hover:bg-[#F3F4F6] hover:text-[#364658]'}`}>
            <I size={16} />
          </button>
        ))}
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* ---- 56px header ---- */}
        <header className="flex h-14 flex-shrink-0 items-center gap-3 border-b border-[#E5E7EB] bg-white px-4">
          <span className="text-[17px] font-semibold tracking-tight text-[#364658]">motadata</span>

          {/* the visible way in — M1 never has to know a shortcut exists */}
          <button onClick={() => { setSeed(undefined); setOpen(true); }}
            className="ml-6 flex h-9 w-[380px] items-center gap-2.5 rounded border border-[#D1D5DB] bg-white px-3
                       text-left transition-colors hover:border-[#3D8BD0]">
            <Search size={15} className="text-[#9CA3AF]" />
            <span className="flex-1 text-[13px] text-[#9CA3AF]">Search a ticket, asset, or setting</span>
            <Kbd>⌘K</Kbd>
          </button>

          <div className="ml-auto flex items-center gap-1">
            <button className="inline-flex h-8 items-center gap-1.5 rounded border border-[#E9D5FF] bg-[#FAF5FF] px-2.5 text-[12px] font-medium text-[#6D28D9]">
              <Sparkles size={14} /> Ask AI
            </button>
            <button className="flex size-8 items-center justify-center rounded bg-[#3D8BD0] text-white hover:bg-[#2F7AB8]"><Plus size={16} /></button>
            {[Calendar, Bell, Download, Settings, Keyboard].map((I, i) => (
              <button key={i} className="flex size-8 items-center justify-center rounded text-[#7B8FA5] hover:bg-[#F3F4F6] hover:text-[#364658]">
                <I size={15} />
              </button>
            ))}
            <Avatar name="Yash Gaudani" size={8} />
          </div>
        </header>

        {/* ---- content: a list page for context ---- */}
        <main className="min-w-0 flex-1 px-6 py-4">
          <div className="mb-3 flex items-center gap-3">
            <h1 className="text-[20px] font-semibold text-[#364658]">Requests</h1>
            <button className="inline-flex items-center gap-1 rounded px-2 py-1 text-[13px] font-medium text-[#64748B] hover:bg-[#F3F4F6]">
              All Open Requests <ChevronDown size={14} />
            </button>
            <button onClick={() => setPanel(!panel)}
              className="ml-auto inline-flex h-9 items-center gap-1.5 rounded border border-[#DFE5ED] bg-white px-3 text-[13px] font-medium text-[#364658] hover:bg-[#F5F7FA]">
              <SlidersHorizontal size={14} /> {panel ? 'Hide' : 'Show'} state inspector
            </button>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
            <table className="w-full">
              <thead className="border-b border-[#E5E7EB]">
                <tr>
                  {['Subject', 'Requester', 'Assignee', 'Status', 'Priority'].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left text-[12px] font-semibold tracking-wider text-[#364658]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {RECORDS.filter((r) => r.kind === 'request' && !r.restricted).slice(0, 8).map((r) => (
                  <tr key={r.id} className="transition-colors hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2">
                        <IdPill compact>{r.ref}</IdPill>
                        <span className="text-[13px] text-[#364658]">{r.title}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[13px] text-[#64748B]">{r.extra}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-2 text-[13px] text-[#364658]">
                        <Avatar name={r.assignee ?? ''} size={6} />{r.assignee}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-[13px] text-[#364658]">
                        <Dot tone={r.statusTone} />{r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[13px] text-[#64748B]">{r.age}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>

      {/* ---- state inspector ---- */}
      {panel && (
        <aside className="w-[320px] flex-shrink-0 overflow-y-auto border-l border-[#E5E7EB] bg-white">
          <div className="border-b border-[#DFE5ED] px-4 py-3">
            <h2 className="text-[14px] font-semibold text-[#364658]">State inspector</h2>
            <p className="mt-0.5 text-[12px] text-[#7B8FA5]">
              Most states are reachable by typing. These force the ones that aren’t.
            </p>
          </div>

          <div className="px-4 py-3">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF]">Environment</div>
            {([
              ['notesIndexed', 'Conversation indexing'],
              ['aiAvailable', 'AI available'],
              ['indexAvailable', 'Search index up'],
              ['corpusCounts', 'Corpus-map counts'],
              ['emptyTenant', 'Empty tenant'],
            ] as [keyof Env, string][]).map(([k, label]) => (
              <label key={k} className="flex items-center justify-between py-1.5 text-[13px] text-[#364658]">
                {label}
                <button onClick={() => setEnv({ ...env, [k]: !env[k] })}
                  className={`flex h-5 w-9 flex-shrink-0 items-center rounded-full px-0.5 transition-colors ${
                    env[k] ? 'bg-[#3D8BD0]' : 'bg-[#CBD5E1]'}`}>
                  <span className={`size-4 rounded-full bg-white transition-transform ${env[k] ? 'translate-x-4' : ''}`} />
                </button>
              </label>
            ))}
            <label className="mt-2 flex items-center justify-between text-[13px] text-[#364658]">
              Sessions
              <span className="flex items-center gap-2">
                <input type="range" min={1} max={9} value={env.sessions}
                  onChange={(e) => setEnv({ ...env, sessions: +e.target.value })}
                  className="w-24 accent-[#3D8BD0]" />
                <CountBadge active>{env.sessions}</CountBadge>
              </span>
            </label>
            <label className="mt-1 flex items-center justify-between text-[13px] text-[#364658]">
              Fan-out
              <span className="flex items-center gap-2">
                <input type="range" min={1} max={30} value={env.fanOut}
                  onChange={(e) => setEnv({ ...env, fanOut: +e.target.value })}
                  className="w-24 accent-[#3D8BD0]" />
                <CountBadge>{env.fanOut}/30</CountBadge>
              </span>
            </label>
          </div>

          <div className="border-t border-[#F0F2F5] px-4 py-3">
            <div className="mb-2 text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF]">Every state</div>
            <div className="space-y-0.5">
              {PRESETS.map((p) => (
                <button key={p.label} onClick={() => runPreset(p)}
                  className="w-full rounded px-2 py-1.5 text-left transition-colors hover:bg-[#F9FAFB]">
                  <span className="block text-[12.5px] font-medium text-[#364658]">{p.label}</span>
                  <span className="mt-0.5 block text-[11px] leading-[1.45] text-[#9CA3AF]">{p.note}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      )}

      <GlobalSearch open={open} onClose={() => setOpen(false)} env={env} initialQuery={seed} />
    </div>
  );
}
