import { formatCurrency } from '@/utils/financeFormat';

export default function EarningsSummary({ data, variant = 'default' }) {
  const plain = variant === 'plain';
  const panel = plain ? 'rounded-2xl border border-gray-300 bg-(--panel)' : 'rounded-xl staff-summary';
  const amount = plain ? 'text-lg sm:text-xl' : 'text-xl tracking-tight sm:text-2xl';
  return (
    <dl className={'mb-6 grid overflow-hidden sm:grid-cols-3 ' + panel}>
      {[
        ['Income', data.totalRevenue, 'text-(--foreground)'],
        ['Expenses', data.totalExpenses, 'text-(--foreground)'],
        ['Net earnings', data.netEarnings, data.netEarnings < 0 ? 'text-red-700' : 'text-emerald-700']
      ].map(([label, value, color]) => (
        <div key={label} className="flex flex-wrap items-center justify-between gap-2 border-gray-200 px-4 py-3 not-last:border-b sm:block sm:p-5 sm:not-last:border-r sm:not-last:border-b-0">
          <dt className="text-sm text-zinc-600">{label}</dt>
          <dd className={`font-semibold tabular-nums sm:mt-1 [overflow-wrap:anywhere] ${amount} ${color}`}>{formatCurrency(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
