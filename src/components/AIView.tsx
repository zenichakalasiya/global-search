import { useEffect, useRef, useState } from 'react';
import {
  Sparkles, ArrowLeft, Maximize2, Minimize2, X, CornerDownLeft, Square,
  AlertTriangle, BookOpen, Ticket,
} from 'lucide-react';
import type { Env, Item } from '../lib/engine';
import { IdPill, Kbd, GroupHeader, Strip, GhostButton } from './ui';

export interface AISeed {
  query: string;
  record?: Item;
  reason: 'zero' | 'deepdive';
}

/* The agent reaches request / task / worklog / service-catalog only.
   Never offer an action for an object with no tool behind it. */
const TOOLED = new Set(['request', 'task']);

const CAPABILITIES: Record<string, string[]> = {
  request: ['Summarise this ticket', 'Find similar requests', 'Draft a reply', 'Suggest a KB article'],
  task: ['Summarise this task', 'Update status'],
};

type Phase = 'compose' | 'thinking' | 'answered';

export function AIView({
  seed, env, onBack, onClose, onOpen,
}: {
  seed: AISeed; env: Env; onBack: () => void; onClose: () => void; onOpen: (i: Item) => void;
}) {
  const [phase, setPhase] = useState<Phase>('compose');
  const [text, setText] = useState(seed.reason === 'zero' ? seed.query : '');
  const [full, setFull] = useState(false);
  const [step, setStep] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  /* ⌘\ expands. Full screen adds history, not capability. */
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === '\\') { e.preventDefault(); setFull((f) => !f); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  useEffect(() => {
    if (phase !== 'thinking') return;
    const a = setTimeout(() => setStep(1), 700);
    const b = setTimeout(() => setStep(2), 1500);
    const c = setTimeout(() => setPhase('answered'), 2400);
    return () => { clearTimeout(a); clearTimeout(b); clearTimeout(c); };
  }, [phase]);

  const send = () => { if (text.trim()) { setStep(0); setPhase('thinking'); } };

  const tooled = seed.record ? TOOLED.has(seed.record.kind) : false;
  const caps = seed.record ? CAPABILITIES[seed.record.kind] ?? [] : [];

  /* AI unavailable — degrade to retrieval, never render a provider error */
  if (!env.aiAvailable) {
    return (
      <div className="flex flex-col">
        <Header onBack={onBack} onClose={onClose} full={full} setFull={setFull} />
        <div className="p-3">
          <Strip tone="warn" icon={<AlertTriangle size={14} className="text-[#EA580C]" />}
            action={<GhostButton onClick={onBack}>Back to results</GhostButton>}>
            AI is unavailable right now — here are the matching records.
          </Strip>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex min-h-0 flex-col ${full ? 'h-[86vh]' : ''}`}>
      <Header onBack={onBack} onClose={onClose} full={full} setFull={setFull} />

      <div className="flex min-h-0 flex-1">
        {full && (
          <aside className="w-[172px] flex-shrink-0 border-r border-[#F0F2F5] px-2 py-3">
            <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-[#9CA3AF]">History</div>
            {['Salesforce password', 'How SLA escalation works', 'VPN for contractors'].map((h) => (
              <div key={h} className="truncate rounded px-2 py-1.5 text-[12px] text-[#64748B] hover:bg-[#F9FAFB]">{h}</div>
            ))}
          </aside>
        )}

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
            {/* why you are here */}
            {phase === 'compose' && seed.reason === 'zero' && (
              <div className="mb-3 rounded border border-[#DFE5ED] bg-[#F8FAFC] px-3 py-2 text-[12px] text-[#64748B]">
                Nothing matched <b className="font-semibold text-[#364658]">“{seed.query}”</b>. You can ask instead.
              </div>
            )}

            {seed.record && (
              <div className="mb-3 flex items-center gap-2 text-[12px] text-[#7B8FA5]">
                <span className="inline-flex items-center gap-1.5 rounded bg-[#F1F5F9] px-2 py-1">
                  {seed.record.ref && <IdPill compact>{seed.record.ref}</IdPill>}
                  <span className="max-w-[220px] truncate text-[#364658]">{seed.record.title}</span>
                  <button className="text-[#7B8FA5] hover:text-[#364658]"><X size={11} /></button>
                </span>
                in context
              </div>
            )}

            {/* capability-honest offers */}
            {phase === 'compose' && seed.record && (
              <div className="mb-3 flex flex-wrap gap-1.5">
                {tooled ? caps.map((c) => (
                  <button key={c} onClick={() => { setText(c); setTimeout(send, 0); }}
                    className="rounded border border-[#DFE5ED] bg-white px-2.5 py-1 text-[12px] text-[#364658] hover:bg-[#F5F7FA]">
                    {c}
                  </button>
                )) : (
                  <span className="text-[12px] text-[#9CA3AF]">
                    No AI tools exist for {seed.record.kind} yet — answers come from knowledge only.
                  </span>
                )}
              </div>
            )}

            {phase !== 'compose' && (
              <div className="mb-3 flex justify-end">
                <div className="max-w-[80%] rounded-lg bg-[#EBF5FF] px-3 py-2 text-[13px] text-[#364658]">{text}</div>
              </div>
            )}

            {phase === 'thinking' && (
              <div className="text-[13px] text-[#7B8FA5]">
                <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#8B5CF6]">
                  <Sparkles size={13} /> ServiceOps AI
                </div>
                <ol className="space-y-1">
                  <li className={step >= 0 ? 'text-[#364658]' : ''}>Searching the knowledge base…</li>
                  {step >= 1 && <li className="text-[#364658]">Reading 3 articles…</li>}
                  {step >= 2 && <li className="text-[#364658]">Composing an answer…</li>}
                </ol>
              </div>
            )}

            {phase === 'answered' && (
              <>
                <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#8B5CF6]">
                  <Sparkles size={13} /> ServiceOps AI
                </div>
                <p className="text-[13px] leading-[1.65] text-[#364658]">
                  {seed.record
                    ? `${seed.record.ref} has been open ${seed.record.age ?? 'a while'} and is past its first-response target. The requester asked twice about licensing; the last reply was from the system, not a technician.`
                    : 'That isn’t something ServiceOps manages directly. Third-party application access is handled through a service request, and your organisation routes those to the identity team.'}
                </p>

                <div className="mt-3">
                  <GroupHeader label="Sources" right="2" />
                  {[
                    { ref: 'KB-12', t: 'Requesting third-party app access' },
                    { ref: 'KB-4', t: 'How to Reset Your Password' },
                  ].map((s) => (
                    <button key={s.ref}
                      onClick={() => onOpen({ id: s.ref, kind: 'knowledge', ref: s.ref, title: s.t })}
                      className="mx-1 flex w-[calc(100%-8px)] items-center gap-2.5 rounded px-2 py-1.5 text-left hover:bg-[#F9FAFB]">
                      <span className="flex size-7 items-center justify-center rounded bg-[#F1F5F9] text-[#7B8FA5]"><BookOpen size={14} /></span>
                      <IdPill compact>{s.ref}</IdPill>
                      <span className="truncate text-[13px] text-[#364658]">{s.t}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-3">
                  <GroupHeader label="Next" />
                  <div className="flex flex-wrap gap-1.5 px-3">
                    {(seed.record
                      ? ['Draft a reply to the requester', 'Find similar requests']
                      : ['Raise a service request for app access', 'Who administers this?']
                    ).map((n) => (
                      <button key={n} onClick={() => { setText(n); setPhase('thinking'); setStep(0); }}
                        className="rounded border border-[#DFE5ED] bg-white px-2.5 py-1 text-[12px] text-[#364658] hover:bg-[#F5F7FA]">
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* composer — pre-loaded, never auto-sent */}
          <div className="border-t border-[#DFE5ED] px-4 py-3">
            <div className="flex items-center gap-2 rounded border border-[#DFE5ED] bg-white px-3 py-2 focus-within:border-[#3D8BD0] focus-within:ring-1 focus-within:ring-[#3D8BD0]">
              <input
                ref={inputRef} value={text} onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder={seed.record ? 'What’s the history here?' : 'Ask a follow-up'}
                className="min-w-0 flex-1 bg-transparent text-[13px] text-[#364658] outline-none placeholder:text-[#9CA3AF]"
              />
              {phase === 'thinking' ? (
                <button onClick={() => setPhase('answered')}
                  className="inline-flex h-7 items-center gap-1.5 rounded border border-[#DFE5ED] px-2 text-[12px] text-[#64748B]">
                  <Square size={11} /> Stop
                </button>
              ) : (
                <button onClick={send} disabled={!text.trim()}
                  className="inline-flex h-7 items-center gap-1.5 rounded bg-[#3D8BD0] px-2.5 text-[12px] font-medium text-white
                             transition-colors hover:bg-[#2F7AB8] disabled:bg-[#CBD5E1]">
                  Ask <CornerDownLeft size={12} />
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[11px] text-[#9CA3AF]">
              Answers come from the ServiceOps knowledge base. AI can make mistakes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Header({ onBack, onClose, full, setFull }: {
  onBack: () => void; onClose: () => void; full: boolean; setFull: (f: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-2 border-b border-[#DFE5ED] px-3 py-2.5">
      <button onClick={onBack}
        className="inline-flex h-7 items-center gap-1.5 rounded px-2 text-[12px] font-medium text-[#64748B] hover:bg-[#F3F4F6] hover:text-[#364658]">
        <ArrowLeft size={14} /> Back to results
      </button>
      <span className="mx-auto inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#364658]">
        <Sparkles size={14} className="text-[#8B5CF6]" /> ServiceOps AI
      </span>
      <button onClick={() => setFull(!full)} title="Full screen"
        className="flex size-8 items-center justify-center rounded text-[#7B8FA5] hover:bg-[#F3F4F6] hover:text-[#364658]">
        {full ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
      </button>
      <Kbd>⌘\</Kbd>
      <button onClick={onClose}
        className="flex size-8 items-center justify-center rounded text-[#7B8FA5] hover:bg-[#F3F4F6] hover:text-[#364658]">
        <X size={18} />
      </button>
    </div>
  );
}

export { Ticket };
