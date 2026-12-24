import { Link } from 'react-router-dom';
import { Cake } from 'lucide-react';

export default function BirthdayCard({ members }) {
  return (
    <section className="analytics-card analytics-birthdays mt-3 rounded-xl border border-(--edge) px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-bold sm:text-base">
          <Cake size={17} aria-hidden="true" className="text-(--accent)"/> Member birthdays
        </h3>
        {members.length > 0 && <Link to="/admin/birthdays" className="py-1.5 text-[13px] font-semibold text-(--accent)">Show all →</Link>}
      </div>
      {members.length ? <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {members.slice(0, 4).map(({ _id, name, plan, daysUntil }) => (
          <li key={_id} className="flex min-w-0 items-center justify-between gap-3 rounded-lg bg-(--analytics-inset) px-3 py-2 text-[13px]">
            <span className="min-w-0 wrap-anywhere font-medium">{name}
              {plan && <span className="ml-1 font-normal text-(--muted)">({plan})</span>}
            </span>
            <span className="shrink-0 text-xs font-semibold text-(--accent)">
              {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : 'In ' + daysUntil + ' days'}
            </span>
          </li>
        ))}
      </ul> : <p className="mt-1 text-xs text-(--muted)">No birthdays in the next 30 days.</p>}
    </section>
  );
}
