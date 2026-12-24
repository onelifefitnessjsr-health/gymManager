import { useState } from 'react';

export default function AgeDistribution({ ages }) {
  const [expanded, setExpanded] = useState(false);
  const ranked = Object.entries(ages)
    .filter(([age]) => age !== 'unknown')
    .sort(([a, countA], [b, countB]) => countB - countA || Number(a) - Number(b));
  const visible = expanded ? ranked : ranked.slice(0, 5);

  return (
    <section className="analytics-card rounded-xl border border-(--edge) p-4 sm:col-span-2 lg:col-span-1">
      <h3 className="mb-2 text-sm font-bold sm:text-base">Age distribution</h3>
      {!ranked.length && <p className="text-sm text-(--muted)">No ages recorded.</p>}
      <dl className="max-h-72 overflow-y-auto text-[13px] sm:text-sm [&_dt]:font-medium">
        {visible.map(([age, count]) => (
          <div key={age} className="flex items-center justify-between gap-3 py-1">
            <dt className="w-16 text-(--muted)">{age} {age === '1' ? 'year' : 'years'}</dt>
            <dd className="flex flex-1 items-center gap-3 font-semibold tabular-nums">
              <span aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-(--analytics-inset)">
                <span className={`block h-full rounded-full ${count === ranked[0][1] ? 'bg-(--analytics-lime)' : 'bg-[#aab989]'}`}
                  style={{ width: count / ranked[0][1] * 100 + '%' }}/>
              </span>
              <span className="min-w-6 text-right">{count}</span>
            </dd>
          </div>
        ))}
        {ages.unknown > 0 && <div className="mt-2 flex justify-between gap-3 border-t border-(--edge) pt-2 text-xs text-(--muted)">
          <dt>Not recorded</dt><dd>{ages.unknown}</dd>
        </div>}
      </dl>
      {ranked.length > 5 && <button type="button" className="mt-1 min-h-9 text-[13px] font-semibold text-(--accent)"
        aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? 'Show fewer ages' : 'Show all ages'}
      </button>}
    </section>
  );
}
