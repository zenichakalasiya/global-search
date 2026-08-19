/* Style-guide atoms. Every class here traces to a numbered section of
   UI-STYLE-GUIDE.md. Controls are `rounded` (4px); surfaces are `rounded-lg`. */

import type { ReactNode } from 'react';

/* §1.3 — dot colours by value. Reuse this map rather than re-deciding. */
export const TONE: Record<string, string> = {
  open: '#3D8BD0', progress: '#F59E0B', pending: '#F59E0B',
  done: '#22C55E', closed: '#94A3B8', critical: '#EF4444', high: '#EF4444',
};

export const TINT: Record<string, { bg: string; fg: string }> = {
  critical: { bg: '#FEF3F2', fg: '#DC2626' },
  high: { bg: '#FFF7ED', fg: '#EA580C' },
  pending: { bg: '#FFF7ED', fg: '#D97706' },
  done: { bg: '#F0FDF4', fg: '#22A06B' },
  closed: { bg: '#F1F5F9', fg: '#64748B' },
  open: { bg: '#EBF5FF', fg: '#3D8BD0' },
  ai: { bg: '#F3E8FF', fg: '#8B5CF6' },
};

/* §7.1 */
export function Dot({ tone = 'closed', size = 2 }: { tone?: string; size?: number }) {
  return (
    <span
      className={`inline-block flex-shrink-0 rounded-full ${size === 2 ? 'size-2' : 'size-1.5'}`}
      style={{ background: TONE[tone] ?? TONE.closed }}
    />
  );
}

/* §7.2 — the record identifier, everywhere it appears */
export function IdPill({ children, compact }: { children: ReactNode; compact?: boolean }) {
  return (
    <span
      className={`flex-shrink-0 whitespace-nowrap rounded bg-[#E8F4FD] font-semibold text-[#3D8BD0] ${
        compact ? 'px-1.5 py-0.5 text-[11px]' : 'px-2 py-0.5 text-[12px]'
      }`}
    >
      {children}
    </span>
  );
}

/* §7.3 — rounded-sm is deliberate: it separates a state badge from a control */
export function StatusBadge({ tone = 'closed', children }: { tone?: string; children: ReactNode }) {
  const t = TINT[tone] ?? TINT.closed;
  return (
    <span className="whitespace-nowrap rounded-sm px-2 py-0.5 text-[11px] font-medium"
      style={{ background: t.bg, color: t.fg }}>
      {children}
    </span>
  );
}

/* §7.4 */
export function CountBadge({ children, active }: { children: ReactNode; active?: boolean }) {
  return (
    <span className={`rounded-sm px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
      active ? 'bg-[#EBF5FF] text-[#3D8BD0]' : 'bg-[#F1F5F9] text-[#64748B]'}`}>
      {children}
    </span>
  );
}

/* §7.8 */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded border
                    border-[#DFE5ED] bg-[#F8FAFC] px-1 font-sans text-[10px] font-medium text-[#7B8FA5]">
      {children}
    </kbd>
  );
}

/* §7.7 — initials in a rounded square, never a circle */
const AV = ['#6366F1', '#10B981', '#F59E0B', '#EC4899', '#3D8BD0', '#8B5CF6', '#EF4444', '#14B8A6', '#84CC16', '#64748B'];
export function Avatar({ name, size = 6 }: { name: string; size?: number }) {
  if (!name || name === 'Unassigned') {
    return <span className={`flex size-${size} flex-shrink-0 items-center justify-center rounded bg-[#D1D5DB] text-[10px] font-medium text-white`}>—</span>;
  }
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const color = AV[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length];
  return (
    <span className={`flex size-${size} flex-shrink-0 items-center justify-center rounded text-[10px] font-medium text-white`}
      style={{ background: color }}>
      {initials}
    </span>
  );
}

/* §7.5 — toggleable filter pill */
export function FilterPill({ on, children, onClick }: { on?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <button onClick={onClick}
      className={`rounded px-2 py-0.5 text-[12px] font-medium transition-colors ${
        on ? 'bg-[#EBF5FF] text-[#3D8BD0]' : 'text-[#7B8FA5] hover:bg-[#F3F4F6]'}`}>
      {children}
    </button>
  );
}

/* §2 — uppercase group header, used above every grouped list */
export function GroupHeader({ label, right }: { label: string; right?: ReactNode }) {
  return (
    <div className="flex items-baseline gap-2 px-3 pb-1 pt-2">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-[#7B8FA5]">{label}</span>
      {right && <span className="ml-auto text-[11px] text-[#9CA3AF] tabular-nums">{right}</span>}
    </div>
  );
}

/* §17.2 — skeletons mirror the shape of what is loading */
export function Skeleton({ w = '52%' }: { w?: string }) {
  return <div className="h-3 animate-pulse rounded bg-[#F1F5F9]" style={{ width: w }} />;
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <div className="size-8 flex-shrink-0 animate-pulse rounded bg-[#F1F5F9]" />
      <div className="flex flex-1 flex-col gap-1.5">
        <Skeleton w="58%" />
        <Skeleton w="34%" />
      </div>
    </div>
  );
}

/* §17.3 — inline warning / info strip */
export function Strip({
  tone = 'info', icon, children, action,
}: { tone?: 'info' | 'warn' | 'ai'; icon?: ReactNode; children: ReactNode; action?: ReactNode }) {
  const styles = {
    info: 'border-[#DFE5ED] bg-[#F8FAFC] text-[#64748B]',
    warn: 'border-[#FED7AA] bg-[#FFF7ED] text-[#9A3412]',
    ai: 'border-[#E9D5FF] bg-[#FAF5FF] text-[#6D28D9]',
  }[tone];
  return (
    <div className={`mx-3 my-2 flex items-center gap-2.5 rounded border px-3 py-2 text-[12px] ${styles}`}>
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span className="min-w-0 flex-1 leading-[1.5]">{children}</span>
      {action}
    </div>
  );
}

/* §4.2 */
export function GhostButton({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button onClick={onClick}
      className="inline-flex h-7 flex-shrink-0 items-center gap-1.5 rounded border border-[#DFE5ED]
                 bg-white px-2.5 text-[12px] font-medium text-[#364658] transition-colors hover:bg-[#F5F7FA]">
      {children}
    </button>
  );
}

/* §4.1 */
export function PrimaryButton({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button onClick={onClick}
      className="inline-flex h-8 items-center gap-1.5 rounded bg-[#3D8BD0] px-3 text-[13px]
                 font-medium text-white transition-colors hover:bg-[#2F7AB8]">
      {children}
    </button>
  );
}

/* §17.1 — an empty state always offers the action that fills it */
export function EmptyState({ icon, title, body, action }: {
  icon: ReactNode; title: string; body?: string; action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-3 inline-flex size-14 items-center justify-center rounded-full bg-[#F5F7FA] text-[#9CA3AF]">
        {icon}
      </div>
      <p className="text-[14px] font-medium text-[#364658]">{title}</p>
      {body && <p className="mt-1 max-w-[420px] text-[13px] leading-[1.6] text-[#7B8FA5]">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
