import { useEffect, useMemo, useRef, useState } from 'react';
import { Command } from 'cmdk';
import {
  Search, X, CornerDownLeft, Sparkles, BookOpen, ArrowUpRight, Lock, AlertTriangle,
  RotateCw, Ticket, HardDrive, Boxes, ShieldAlert, Package, FolderKanban, FileText,
  Settings2, Users, LayoutGrid, ListFilter, Plus, ImageIcon, Undo2, Check,
} from 'lucide-react';
import {
  search, recents, seedRecents, recordVisit, QUEUES, QUICK_ACTIONS, CORPUS_MAP, EXAMPLES,
  type Env, type Item, type ResultGroup,
} from '../lib/engine';
import { TABS, RECORD_ACTIONS } from '../data/catalog';
import {
  Dot, IdPill, StatusBadge, CountBadge, Kbd, Avatar, GroupHeader, SkeletonRow,
  Strip, EmptyState, GhostButton,
} from './ui';
import { AIView, type AISeed } from './AIView';

const KIND_ICON: Record<string, typeof Ticket> = {
  request: Ticket, task: ListFilter, asset: HardDrive, ci: Boxes, patch: Package,
  cve: ShieldAlert, knowledge: BookOpen, project: FolderKanban, purchase: FileText,
  view: ListFilter, action: Plus, setting: Settings2, report: FileText,
  person: Users, module: LayoutGrid,
};

function Icon({ kind, className = '' }: { kind: string; className?: string }) {
  const C = KIND_ICON[kind] ?? Ticket;
  return <C size={15} className={`flex-shrink-0 ${className}`} />;
}

/* ------------------------------------------------------------------ row */

function Row({
  item, onRun, onAsk, showAI = true,
}: { item: Item; onRun: (i: Item) => void; onAsk?: (i: Item) => void; showAI?: boolean }) {
  const meta: string[] = [];
  if (item.status) meta.push(item.status);
  if (item.assignee) meta.push(item.assignee);
  if (item.age) meta.push(item.age);
  if (item.extra) meta.push(item.extra);

  return (
    <Command.Item
      value={`${item.id} ${item.title} ${item.ref ?? ''}`}
      onSelect={() => onRun(item)}
      className="group mx-2 flex items-center gap-3 rounded px-2 py-2 text-[13px]
                 data-[selected=true]:bg-[#EBF5FF]"
    >
      <span className="flex size-8 flex-shrink-0 items-center justify-center rounded bg-[#F1F5F9] text-[#7B8FA5]
                       group-data-[selected=true]:bg-white group-data-[selected=true]:text-[#3D8BD0]">
        <Icon kind={item.kind} />
      </span>

      {item.ref && <IdPill compact>{item.ref}</IdPill>}

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate font-medium text-[#364658]">{item.title || '—'}</span>
          {item.licenceGated && (
            <span className="flex-shrink-0 rounded-sm bg-[#FFF7ED] px-1.5 py-0.5 text-[10px] font-medium text-[#9A3412]">
              Not in your plan
            </span>
          )}
        </span>
        {(item.desc || item.filter || meta.length > 0) && (
          <span className="mt-0.5 flex items-center gap-1.5 truncate text-[12px] text-[#7B8FA5]">
            {item.statusTone && <Dot tone={item.statusTone} size={1.5} />}
            {item.filter
              ? <span><span className="font-medium text-[#64748B]">{item.filter.split(' = ')[0]}</span> = {item.filter.split(' = ')[1]}</span>
              : item.desc ?? meta.join(' · ')}
          </span>
        )}
      </span>

      {item.subtype && (
        <span className="hidden flex-shrink-0 text-[11px] text-[#9CA3AF] sm:inline">{item.subtype}</span>
      )}
      {typeof item.count === 'number' && <CountBadge>{item.count}</CountBadge>}

      <span className="ml-auto flex flex-shrink-0 items-center gap-1.5 opacity-0 transition-opacity
                       group-data-[selected=true]:opacity-100">
        {item.setupGuide && (
          <span className="inline-flex items-center gap-1 rounded border border-[#DFE5ED] bg-white px-1.5 py-0.5 text-[10px] text-[#64748B]">
            <BookOpen size={11} /> Setup guide
          </span>
        )}
        {showAI && !item.licenceGated && onAsk && (
          <button
            onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); onAsk(item); }}
            className="inline-flex items-center gap-1 rounded border border-[#E9D5FF] bg-[#FAF5FF] px-1.5 py-0.5
                       text-[10px] text-[#6D28D9] hover:bg-[#F3E8FF]">
            <Sparkles size={11} /> Ask AI
          </button>
        )}
        <Kbd>↵</Kbd>
      </span>
    </Command.Item>
  );
}

/* ------------------------------------------------------------- best bet */

function BestBet({ item, matchedField, onRun, onAsk }: {
  item: Item; matchedField?: string; onRun: (i: Item) => void; onAsk: (i: Item) => void;
}) {
  const tabs = TABS[item.kind] ?? [];
  const actions = RECORD_ACTIONS[item.kind] ?? [];
  return (
    <div className="mx-2 mb-1 rounded-lg border border-[#DFE5ED] bg-[#F8FBFF] p-3">
      <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#7B8FA5]">
        Jump to {matchedField && <span className="font-normal normal-case tracking-normal text-[#9CA3AF]">· matched {matchedField}</span>}
      </div>
      <div className="flex items-start gap-3">
        <span className="flex size-9 flex-shrink-0 items-center justify-center rounded bg-white text-[#3D8BD0]">
          <Icon kind={item.kind} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {item.ref && <IdPill>{item.ref}</IdPill>}
            <span className="text-[15px] font-semibold text-[#364658]">{item.title}</span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#7B8FA5]">
            {item.statusTone && <span className="inline-flex items-center gap-1.5"><Dot tone={item.statusTone} />{item.status}</span>}
            {item.assignee && <><span>·</span><span className="inline-flex items-center gap-1.5"><Avatar name={item.assignee} size={5} />{item.assignee}</span></>}
            {item.age && <><span>·</span><span>{item.age}</span></>}
            {item.extra && <><span>·</span><span>{item.extra}</span></>}
            {item.status === 'Open' && item.age === '9h' && <StatusBadge tone="critical">Overdue</StatusBadge>}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <button onClick={() => onRun(item)}
              className="inline-flex h-7 items-center gap-1.5 rounded bg-[#3D8BD0] px-2.5 text-[12px] font-medium text-white hover:bg-[#2F7AB8]">
              Open <Kbd>↵</Kbd>
            </button>
            <button onClick={() => onAsk(item)}
              className="inline-flex h-7 items-center gap-1.5 rounded border border-[#E9D5FF] bg-[#FAF5FF] px-2.5 text-[12px] font-medium text-[#6D28D9] hover:bg-[#F3E8FF]">
              <Sparkles size={13} /> Ask AI about this
            </button>
            {actions.slice(0, 2).map((a) => <GhostButton key={a}>{a}</GhostButton>)}
          </div>

          {tabs.length > 0 && (
            <div className="mt-3 border-t border-[#F0F2F5] pt-2">
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
                Go to · inside this record
              </div>
              <div className="flex flex-wrap gap-1">
                {tabs.filter((t) => !t.absent).slice(0, 6).map((t) => (
                  <span key={t.name}
                    className="inline-flex items-center gap-1 rounded border border-[#DFE5ED] bg-white px-2 py-0.5 text-[11px] text-[#64748B]">
                    {t.name}
                    {t.note && <span className="text-[#9CA3AF]">· {t.note}</span>}
                  </span>
                ))}
                {tabs.some((t) => t.absent) && (
                  <span className="inline-flex items-center px-1.5 py-0.5 text-[11px] text-[#9CA3AF]">
                    {tabs.find((t) => t.absent)!.name} not shown — this record has none
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- chips */

function ChipRow({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap gap-1.5 px-3 pb-2">{children}</div>;
}

function Chip({ label, count, tone, onSelect, value }: {
  label: string; count?: number; tone?: string; onSelect: () => void; value: string;
}) {
  return (
    <Command.Item value={value} onSelect={onSelect}
      className="inline-flex items-center gap-1.5 rounded border border-[#DFE5ED] bg-white px-2.5 py-1
                 text-[12px] text-[#364658] transition-colors
                 data-[selected=true]:border-[#3D8BD0] data-[selected=true]:bg-[#EBF5FF]">
      {tone && <Dot tone={tone} size={1.5} />}
      <span className="truncate">{label}</span>
      {typeof count === 'number' && (
        <span className="tabular-nums font-semibold text-[#7B8FA5]">{count}</span>
      )}
    </Command.Item>
  );
}

/* ====================================================================== */

export function GlobalSearch({
  open, onClose, env, initialQuery,
}: { open: boolean; onClose: () => void; env: Env; initialQuery?: string }) {
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(false);
  const [ai, setAi] = useState<AISeed | null>(null);
  const [confirm, setConfirm] = useState<Item | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [image, setImage] = useState<{ ocr?: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { seedRecents(); }, []);
  useEffect(() => {
    if (open) { setQ(initialQuery ?? ''); setAi(null); setImage(null); setConfirm(null); }
  }, [open, initialQuery]);

  /* debounced in-flight — records federate, static corpora paint immediately */
  useEffect(() => {
    if (q.trim().length < 2) { setLoading(false); return; }
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 420);
    return () => clearTimeout(t);
  }, [q]);

  const result = useMemo(() => search(q, env), [q, env]);
  const rec = useMemo(() => recents(env.sessions >= 6 ? 6 : env.sessions >= 2 ? 4 : 0), [env.sessions, open]);

  const run = (i: Item) => {
    recordVisit(i.id, 'open');
    if (i.kind === 'action') { setConfirm(i); return; }
    setToast(`Opened ${i.ref ? i.ref + ' · ' : ''}${i.title}`);
    onClose();
  };
  const ask = (i?: Item) => setAi({ query: q, record: i, reason: i ? 'deepdive' : 'zero' });

  /* ⌘Enter hands the verbatim query to AI, from any state */
  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); ask(); }
    if (e.key === 'Escape' && ai) { e.preventDefault(); setAi(null); }
  };

  const onPaste = (e: React.ClipboardEvent) => {
    const hasImage = Array.from(e.clipboardData.items).some((i) => i.type.startsWith('image/'));
    if (!hasImage) return;
    e.preventDefault();
    if (!env.aiAvailable) { setImage({ }); return; }
    // OCR first, then branch — an identifier still teleports
    setImage({ ocr: 'DESKTOP-5JPPI6F' });
    setQ('DESKTOP-5JPPI6F');
  };

  if (!open) return null;

  const showEmpty = result.shape === 'empty' || result.shape === 'short';
  const firstRun = env.sessions <= 1;
  const veteran = env.sessions >= 6;

  return (
    <>
      <div className="fixed inset-0 z-[9999] flex items-start justify-center bg-[#0F172A]/40 px-4 pt-[10vh]"
        onClick={onClose}>
        <div
          className="so-pop flex max-h-[76vh] w-[720px] max-w-full flex-col overflow-hidden rounded-lg
                     border border-[#DFE5ED] bg-white shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {ai ? (
            <AIView seed={ai} env={env} onBack={() => setAi(null)} onClose={onClose} onOpen={run} />
          ) : (
            <Command shouldFilter={false} loop onKeyDown={onKeyDown} className="flex min-h-0 flex-col">
              {/* ---- input (§6.2) ---- */}
              <div className="flex items-center gap-2.5 border-b border-[#DFE5ED] px-4">
                <Search size={16} className="flex-shrink-0 text-[#9CA3AF]" />
                <Command.Input
                  ref={inputRef} autoFocus value={q} onValueChange={setQ} onPaste={onPaste}
                  placeholder={image ? 'Ask about this image' : 'Search a ticket, asset, or setting'}
                  className="h-12 flex-1 bg-transparent text-[14px] text-[#364658] outline-none placeholder:text-[#9CA3AF]"
                />
                {q && (
                  <button onClick={() => setQ('')} className="flex size-6 items-center justify-center rounded text-[#9CA3AF] hover:bg-[#F3F4F6] hover:text-[#364658]">
                    <X size={14} />
                  </button>
                )}
                <Kbd>esc</Kbd>
              </div>

              <Command.List className="min-h-0 flex-1 overflow-y-auto py-1.5">
                {/* ---- image input ---- */}
                {image && (
                  <div className="mx-3 my-2 flex items-center gap-3 rounded border border-dashed border-[#DFE5ED] bg-[#F8FAFC] px-3 py-2">
                    <span className="flex size-9 items-center justify-center rounded border border-[#DFE5ED] bg-white text-[#9CA3AF]">
                      <ImageIcon size={16} />
                    </span>
                    <div className="min-w-0 flex-1 text-[12px]">
                      <div className="font-medium text-[#364658]">screenshot.png</div>
                      <div className="text-[#7B8FA5]">
                        {image.ocr ? <>Found <span className="font-medium text-[#364658]">“{image.ocr}”</span> in this image</>
                          : 'Images can’t be searched in this tenant. Try the asset tag or serial number instead.'}
                      </div>
                    </div>
                    {image.ocr && <GhostButton onClick={() => ask()}><Sparkles size={12} /> Ask AI</GhostButton>}
                  </div>
                )}

                {/* ================= EMPTY STATE — five bands ================= */}
                {showEmpty && !image && (
                  <>
                    {env.emptyTenant ? (
                      <EmptyState
                        icon={<Search size={24} />}
                        title="Nothing in this tenant yet"
                        body="Once requests, assets and knowledge exist, they’ll be searchable from here."
                        action={<GhostButton><Plus size={12} /> Create Incident</GhostButton>}
                      />
                    ) : (
                      <>
                        {!firstRun && rec.length > 0 && (
                          <>
                            <GroupHeader label="Jump back in" />
                            <ChipRow>
                              {rec.map((r) => (
                                <Chip key={r.id} value={`recent-${r.id}`} label={r.ref ?? r.title}
                                  onSelect={() => run(r)} />
                              ))}
                            </ChipRow>
                          </>
                        )}

                        <GroupHeader label="Your work" right="right now" />
                        <ChipRow>
                          {QUEUES.map((v) => (
                            <Chip key={v.id} value={`queue-${v.id}`} label={v.title.replace('Requests', '').trim() || v.title}
                              count={v.count} tone={v.id === 'w1' ? 'critical' : undefined}
                              onSelect={() => run(v)} />
                          ))}
                        </ChipRow>

                        <GroupHeader label="Do something" />
                        <ChipRow>
                          {(veteran ? QUICK_ACTIONS.slice(0, 3) : QUICK_ACTIONS).map((a) => (
                            <Chip key={a.id} value={`act-${a.id}`} label={a.title} onSelect={() => run(a)} />
                          ))}
                          <span className="inline-flex items-center px-1.5 text-[11px] text-[#9CA3AF]">⋯ 39 more</span>
                        </ChipRow>

                        {veteran ? (
                          <ChipRow>
                            <Chip value="browse-all" label="Browse all types →" onSelect={() => setQ(' ')} />
                          </ChipRow>
                        ) : (
                          <>
                            <GroupHeader label="Browse everything" right={env.corpusCounts ? undefined : 'names only · 0 queries'} />
                            <div className="grid grid-cols-5 gap-1.5 px-3 pb-2">
                              {CORPUS_MAP.map((c) => (
                                <Command.Item key={c.label} value={`corpus-${c.label}`}
                                  onSelect={() => setQ(c.label)}
                                  className="flex flex-col items-center gap-0.5 rounded border border-[#DFE5ED] bg-white px-2 py-2
                                             text-center transition-colors data-[selected=true]:border-[#3D8BD0] data-[selected=true]:bg-[#EBF5FF]">
                                  {env.corpusCounts && (
                                    <span className="text-[13px] font-semibold tabular-nums text-[#364658]">{c.count}</span>
                                  )}
                                  <span className="text-[11px] text-[#64748B]">{c.label}</span>
                                </Command.Item>
                              ))}
                            </div>
                          </>
                        )}

                        <GroupHeader label="Not sure what it’s called?" />
                        <ChipRow>
                          {(veteran ? [] : EXAMPLES).map((e) => (
                            <Chip key={e} value={`ex-${e}`} label={`“${e}”`} onSelect={() => setQ(e)} />
                          ))}
                        </ChipRow>
                        <Command.Item value="ask-ai-empty" onSelect={() => ask()}
                          className="mx-3 mb-2 flex items-center gap-2 rounded px-2 py-1.5 text-[12px] text-[#6D28D9]
                                     data-[selected=true]:bg-[#FAF5FF]">
                          <Sparkles size={14} /> Describe it to ServiceOps AI
                          <span className="ml-auto"><Kbd>⌘↵</Kbd></span>
                        </Command.Item>
                      </>
                    )}
                  </>
                )}

                {/* ================= INDEX DOWN ================= */}
                {!showEmpty && !env.indexAvailable && (
                  <>
                    <Strip tone="warn" icon={<AlertTriangle size={14} className="text-[#EA580C]" />}>
                      Record search is unavailable. You can still navigate and create.
                    </Strip>
                    {result.groups.filter((g) => ['navigate', 'actions', 'settings'].includes(g.key)).map((g) => (
                      <Section key={g.key} g={g} onRun={run} onAsk={ask} />
                    ))}
                  </>
                )}

                {/* ================= RESULTS ================= */}
                {!showEmpty && env.indexAvailable && result.zero === 'none' && (
                  <>
                    {result.rescued && (
                      <Strip icon={<Undo2 size={14} className="text-[#7B8FA5]" />}
                        action={<GhostButton onClick={() => setQ(q + ' ')}>Search “{result.rescued.from}” instead</GhostButton>}>
                        No match for <b className="font-semibold text-[#364658]">{result.rescued.from}</b>.
                        Showing results for <b className="font-semibold text-[#364658]">{result.rescued.to}</b>.
                      </Strip>
                    )}

                    {result.ambiguous && (
                      <>
                        <GroupHeader label="Did you mean" right={`${result.ambiguous.length}`} />
                        {result.ambiguous.map((i) => <Row key={i.id} item={i} onRun={run} />)}
                      </>
                    )}

                    {result.best && (
                      <BestBet item={result.best} matchedField={result.matchedField} onRun={run} onAsk={ask} />
                    )}

                    {result.groups.filter((g) => g.key !== 'jump').map((g) => (
                      <Section key={g.key} g={g} onRun={run} onAsk={ask}
                        loading={loading && g.key === 'records'} />
                    ))}

                    {loading && (
                      <div className="px-1">
                        <GroupHeader label="Records" />
                        <SkeletonRow /><SkeletonRow />
                      </div>
                    )}

                    {!loading && env.fanOut < env.totalModules && (
                      <Strip icon={<ListFilter size={14} className="text-[#7B8FA5]" />}
                        action={<GhostButton>Search all</GhostButton>}>
                        Searched <b className="font-semibold text-[#364658]">{env.fanOut} of {env.totalModules}</b> modules.
                      </Strip>
                    )}

                    <Command.Item value="ask-ai-results" onSelect={() => ask()}
                      className="mx-3 my-1 flex items-center gap-2 rounded px-2 py-2 text-[12px] text-[#6D28D9]
                                 data-[selected=true]:bg-[#FAF5FF]">
                      <Sparkles size={14} />
                      {result.shape === 'question' ? 'Ask AI how this works' : 'Describe what you’re looking for'}
                      <span className="ml-auto"><Kbd>⌘↵</Kbd></span>
                    </Command.Item>
                  </>
                )}

                {/* ================= ZERO — five causes ================= */}
                {!showEmpty && env.indexAvailable && result.zero === 'z4-permission' && (
                  <div className="px-3 py-8 text-center">
                    <p className="text-[13px] text-[#7B8FA5]">No results.</p>
                    <div className="mt-4">
                      <GhostButton><Plus size={12} /> Create an incident</GhostButton>
                    </div>
                  </div>
                )}

                {!showEmpty && env.indexAvailable && result.zero === 'z2-notindexed' && (
                  <>
                    <div className="px-3 pb-1 pt-6 text-center text-[13px] text-[#7B8FA5]">
                      No records matched “{q}”.
                    </div>
                    <Strip tone="warn" icon={<AlertTriangle size={14} className="text-[#EA580C]" />}>
                      <b className="font-semibold">Notes and attachments aren’t indexed in this tenant</b>, so text
                      inside conversations won’t be found.
                    </Strip>
                    <GroupHeader label="What you can do" />
                    <Command.Item value="z2-ai" onSelect={() => ask()}
                      className="mx-2 flex items-center gap-3 rounded px-2 py-2 text-[13px] data-[selected=true]:bg-[#FAF5FF]">
                      <span className="flex size-8 items-center justify-center rounded bg-[#F3E8FF] text-[#8B5CF6]"><Sparkles size={15} /></span>
                      <span className="font-medium text-[#364658]">Search notes with AI</span>
                    </Command.Item>
                    <Command.Item value="z2-admin" onSelect={() => setToast('Opened Admin → Search Preference')}
                      className="mx-2 flex items-center gap-3 rounded px-2 py-2 text-[13px] data-[selected=true]:bg-[#EBF5FF]">
                      <span className="flex size-8 items-center justify-center rounded bg-[#F1F5F9] text-[#7B8FA5]"><Settings2 size={15} /></span>
                      <span className="min-w-0">
                        <span className="block font-medium text-[#364658]">Turn on note indexing</span>
                        <span className="block text-[12px] text-[#7B8FA5]">Admin → System Preference → Search Preference · admins only</span>
                      </span>
                    </Command.Item>
                  </>
                )}

                {!showEmpty && env.indexAvailable && result.zero === 'z1-absent' && (
                  <>
                    <div className="px-3 pb-2 pt-6 text-center text-[13px] text-[#7B8FA5]">
                      Nothing in ServiceOps matched this.
                    </div>
                    {env.aiAvailable ? (
                      <Strip tone="ai" icon={<Sparkles size={14} className="text-[#8B5CF6]" />}
                        action={<GhostButton onClick={() => ask()}>Ask <Kbd>↵</Kbd></GhostButton>}>
                        <b className="font-semibold">Ask ServiceOps AI</b> — it can answer from the knowledge base.
                      </Strip>
                    ) : (
                      <Strip tone="warn" icon={<AlertTriangle size={14} className="text-[#EA580C]" />}>
                        AI is unavailable right now.
                      </Strip>
                    )}
                    <GroupHeader label="Or" />
                    <Command.Item value="z1-create" onSelect={() => setConfirm({ id: 'new', kind: 'action', title: `Create an incident for “${q}”` })}
                      className="mx-2 flex items-center gap-3 rounded px-2 py-2 text-[13px] data-[selected=true]:bg-[#EBF5FF]">
                      <span className="flex size-8 items-center justify-center rounded bg-[#F1F5F9] text-[#7B8FA5]"><Plus size={15} /></span>
                      <span className="font-medium text-[#364658]">Create an incident for “{q}”</span>
                    </Command.Item>
                    <Command.Item value="z1-archive" onSelect={() => setToast('Included archived & spam')}
                      className="mx-2 flex items-center gap-3 rounded px-2 py-2 text-[13px] data-[selected=true]:bg-[#EBF5FF]">
                      <span className="flex size-8 items-center justify-center rounded bg-[#F1F5F9] text-[#7B8FA5]"><Search size={15} /></span>
                      <span className="font-medium text-[#364658]">Search archived &amp; spam too</span>
                    </Command.Item>
                  </>
                )}
              </Command.List>

              {/* ---- footer: keyboard contract, always visible ---- */}
              <div className="flex items-center gap-3 border-t border-[#DFE5ED] bg-[#F8FAFC] px-4 py-2 text-[11px] text-[#7B8FA5]">
                <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> move</span>
                <span className="flex items-center gap-1"><Kbd>↵</Kbd> open</span>
                <span className="flex items-center gap-1"><Kbd>⌘↵</Kbd> ask AI</span>
                <span className="ml-auto flex items-center gap-1.5">
                  <span className="rounded-sm bg-[#EBF5FF] px-1.5 py-0.5 font-semibold text-[#3D8BD0]">{result.mindset}</span>
                  <span className="text-[#9CA3AF]">{result.shape}</span>
                </span>
              </div>
            </Command>
          )}
        </div>
      </div>

      {/* ---- S9 confirm: preview → confirm → undo ---- */}
      {confirm && (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-[#0F172A]/40 px-4"
          onClick={() => setConfirm(null)}>
          <div className="w-[440px] max-w-full rounded-lg border border-[#DFE5ED] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}>
            <div className="border-b border-[#DFE5ED] px-5 py-3">
              <h3 className="text-[16px] font-semibold text-[#364658]">{confirm.title}</h3>
              <p className="mt-0.5 text-[13px] text-[#7B8FA5]">This will change one record.</p>
            </div>
            <div className="px-5 py-4">
              <div className="rounded border border-[#DFE5ED] bg-[#F8FAFC] px-3 py-2 text-[12px]">
                <div className="font-medium text-[#364658]">New incident</div>
                <div className="mt-0.5 text-[#7B8FA5]">Subject pre-filled from your search · Status Open · Assignee you</div>
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-[#DFE5ED] px-5 py-3">
              <span className="text-[12px] text-[#7B8FA5]">Undo available for 10s</span>
              <div className="flex items-center gap-2">
                <GhostButton onClick={() => setConfirm(null)}>Cancel</GhostButton>
                <button onClick={() => { setConfirm(null); setToast('Created INC-211 · Undo'); onClose(); }}
                  className="inline-flex h-8 items-center gap-1.5 rounded bg-[#3D8BD0] px-3 text-[13px] font-medium text-white hover:bg-[#2F7AB8]">
                  <Check size={14} /> Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast text={toast} onDone={() => setToast(null)} />}
    </>
  );
}

/* ------------------------------------------------------------- section */

function Section({ g, onRun, onAsk, loading }: {
  g: ResultGroup; onRun: (i: Item) => void; onAsk: (i: Item) => void; loading?: boolean;
}) {
  if (loading) {
    return (<><GroupHeader label={g.label} /><SkeletonRow /><SkeletonRow /></>);
  }
  const platforms = new Set(g.items.map((i) => i.subtype).filter(Boolean));
  const right = g.key === 'records' && platforms.size > 1
    ? `${g.total} · across ${platforms.size} platforms`
    : `${g.total}`;

  return (
    <>
      <GroupHeader label={g.label} right={right} />
      {g.items.map((i) => (
        <Row key={i.id} item={i} onRun={onRun} onAsk={onAsk} showAI={g.key === 'records'} />
      ))}
      {g.total > g.items.length && g.handoff && (
        <Command.Item value={`more-${g.key}`} onSelect={() => onRun(g.items[0])}
          className="mx-2 flex items-center gap-2 rounded px-2 py-1.5 text-[12px] text-[#3D8BD0]
                     data-[selected=true]:bg-[#EBF5FF]">
          <ArrowUpRight size={13} /> See all {g.total} in {g.handoff}
        </Command.Item>
      )}
      {g.total > g.items.length && !g.handoff && (
        <div className="px-5 pb-1 text-[11px] text-[#9CA3AF]">{g.total - g.items.length} more</div>
      )}
    </>
  );
}

/* --------------------------------------------------------------- toast */

function Toast({ text, onDone }: { text: string; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 2600); return () => clearTimeout(t); }, [onDone]);
  return (
    <div className="so-fade fixed bottom-5 left-1/2 z-[10002] -translate-x-1/2 rounded-lg border border-[#DFE5ED]
                    bg-white px-4 py-2.5 text-[13px] text-[#364658] shadow-lg">
      <span className="inline-flex items-center gap-2">
        <Check size={14} className="text-[#22A06B]" /> {text}
      </span>
    </div>
  );
}

/* Re-export so App can drive the shortcut layer */
export { Lock, CornerDownLeft, RotateCw };
