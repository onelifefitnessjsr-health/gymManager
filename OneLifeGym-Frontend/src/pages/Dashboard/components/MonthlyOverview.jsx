import { BadgeIndianRupee, Layers, Ticket, Users } from 'lucide-react';
import { useFinanceSummary } from '@/api/finance';
import { formatCurrency } from '@/utils/financeFormat';

export default function MonthlyOverview() {
  const { data, isError, refetch } = useFinanceSummary({ period: 'current_month' }, 60_000);

  if (isError) {
    return (
      <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-(--panel) p-4 text-sm text-red-700">
        Could not load this month’s figures. <button onClick={() => refetch()} className="underline">Retry</button>
      </p>
    );
  }

  const figures = [
    ['Active members', data?.activeMembers ?? '—', <Users aria-hidden="true" size={17} strokeWidth={1.75} />, 'mint'],
    ['Net earnings', data && formatCurrency(data.netEarnings), <BadgeIndianRupee aria-hidden="true" size={17} strokeWidth={1.75} />, 'violet', data?.netEarnings < 0 ? 'text-[#ffb4a9]' : 'text-[#25d366]'],
    ['Top plan by revenue', data?.topPlan || '—', <Layers aria-hidden="true" size={17} strokeWidth={1.75} />, 'sky'],
    ['Subscriptions', data?.subscriptions, <Ticket aria-hidden="true" size={17} strokeWidth={1.75} />, 'blue'],
  ];

  return (
    <section aria-labelledby="monthly-heading" className="mb-5">
      <h2 id="monthly-heading" className="mb-2 text-base leading-5 font-semibold tracking-tight text-(--foreground)">This month</h2>
      <dl aria-busy={!data} className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {figures.map(([label, value, icon, tone, valueColor = 'text-(--foreground)']) => (
          <div key={label} data-tone={tone} className="dashboard-metric grid min-w-0 gap-y-1 overflow-hidden rounded-xl staff-highlight px-3 py-3 sm:px-4">
            <dt className="relative text-xs font-medium text-(--muted) sm:text-[13px] sm:leading-5">
              {label}
              {icon}
            </dt>
            <dd className={`text-base leading-6 sm:text-xl sm:leading-7 font-bold tracking-[-0.035em] tabular-nums wrap-anywhere ${valueColor}`}>
              {data ? value : <span className="block h-7 w-2/3 animate-pulse rounded bg-(--control)" />}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
