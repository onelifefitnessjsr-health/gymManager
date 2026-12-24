import { priceText, termText } from '@/utils/plans';

export default function PlanCard({ plan, open, change, busy }) {
  const active = plan.status === 'active';
  const archived = plan.status === 'archived';
  const tone = active ? 'bg-emerald-50 text-emerald-800' : archived ? 'bg-zinc-100 text-zinc-600' : 'bg-amber-50 text-amber-900';
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-zinc-200 bg-(--panel) p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-bold [overflow-wrap:anywhere]">{plan.name}</h2>
        <span className={'rounded-full px-3 py-1 text-xs font-semibold capitalize ' + tone}>{plan.status}</span>
      </div>
      <p className="my-4 text-sm text-(--muted)"><strong className="text-2xl font-bold text-(--foreground)">{priceText(plan.price)}</strong> / {termText(plan)}</p>
      {plan.description && <p className="mb-4 whitespace-pre-line text-sm text-zinc-600 [overflow-wrap:anywhere]">{plan.description}</p>}
      <p className="mt-auto text-xs text-zinc-600">{plan.activeMembers} active {plan.activeMembers === 1 ? 'member' : 'members'} · {active && plan.public ? 'Public' : active ? 'Staff only' : 'Unavailable'} · v{plan.version}</p>
      <fieldset aria-label={"Actions for " + plan.name} disabled={busy} className="mt-4 flex flex-wrap gap-3 border-t border-zinc-100 pt-4 text-sm font-semibold [&_button:hover]:underline">
        {!archived && <button onClick={() => open(plan)}>Edit</button>}
        <button onClick={() => open({ ...plan, _id: undefined, name: (plan.name.slice(0, 73) + ' (copy)'), status: 'paused', public: false })}>Duplicate</button>
        <button onClick={() => change(active ? 'paused' : archived ? 'paused' : 'active')}>{active ? 'Pause' : archived ? 'Restore as paused' : 'Resume'}</button>
        {!archived && <button className="ml-auto text-zinc-600" onClick={() => change('archived')}>Archive</button>}
      </fieldset>
    </article>
  );
}
