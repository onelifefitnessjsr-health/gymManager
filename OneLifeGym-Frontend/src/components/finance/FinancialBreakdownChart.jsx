import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatCurrency } from '@/utils/financeFormat';

const COLORS = {
  income: '#25d366',
  expenses: '#f87171',
  netPositive: '#86efac',
  netNegative: '#ffb4a9',
};

function BreakdownTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-(--edge) bg-[#1f1f1f] px-3 py-2 text-xs text-white shadow-lg">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />
        <span className="font-semibold">{item.name}</span>
      </div>
      <p className="mt-1 tabular-nums text-sm font-bold">{formatCurrency(item.rawValue)}</p>
      <p className="tabular-nums text-(--muted)">{item.share.toFixed(1)}% of chart</p>
    </div>
  );
}

export default function FinancialBreakdownChart({ data, variant = 'default' }) {
  const plain = variant === 'plain';
  const cardClass = plain
    ? 'mb-6 rounded-2xl border border-gray-300 bg-(--panel) p-4 sm:p-5'
    : 'analytics-card mt-3 rounded-xl border border-(--edge) p-4 sm:mt-4 sm:p-5';
  const sliceStroke = plain ? 'var(--panel)' : '#373737';

  const income = Math.max(0, Number(data.totalRevenue) || 0);
  const expenses = Math.max(0, Number(data.totalExpenses) || 0);
  const rawNet = Number(data.netEarnings) || 0;
  const isLoss = rawNet < 0;

  const legendItems = [
    { key: 'income', name: 'Income', rawValue: Number(data.totalRevenue) || 0, chartValue: income, color: COLORS.income },
    { key: 'expenses', name: 'Expenses', rawValue: Number(data.totalExpenses) || 0, chartValue: expenses, color: COLORS.expenses },
    {
      key: 'net',
      name: 'Net earnings',
      rawValue: rawNet,
      // Pie charts cannot plot negative slices; show net loss in the breakdown list instead.
      chartValue: isLoss ? 0 : rawNet,
      color: isLoss ? COLORS.netNegative : COLORS.netPositive,
    },
  ];

  const chartTotal = legendItems.reduce((sum, item) => sum + item.chartValue, 0);
  const slices = legendItems
    .filter(item => item.chartValue > 0)
    .map(item => ({ ...item, share: chartTotal > 0 ? (item.chartValue / chartTotal) * 100 : 0 }));
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  return (
    <section className={cardClass} aria-labelledby="financial-breakdown-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="financial-breakdown-title" className="text-base font-bold">Financial breakdown</h2>
        <p className="text-xs text-(--muted)">Income, expenses &amp; net earnings</p>
      </div>

      {chartTotal === 0 ? (
        <p className="mt-4 text-sm text-(--muted)">No financial activity in this period.</p>
      ) : (
        <div className="mt-4 grid items-center gap-6 sm:grid-cols-[minmax(0,240px)_1fr]">
          <div className="mx-auto h-[220px] w-full max-w-[240px] min-w-0">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="chartValue"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius="86%"
                  startAngle={90}
                  endAngle={-270}
                  stroke={sliceStroke}
                  strokeWidth={2}
                  isAnimationActive={!reduceMotion}
                >
                  {slices.map(slice => (
                    <Cell key={slice.key} fill={slice.color} />
                  ))}
                </Pie>
                <Tooltip content={<BreakdownTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="min-w-0">
            <dl className="divide-y divide-(--edge) text-sm">
              {legendItems.map(item => {
                const share = item.chartValue > 0 && chartTotal > 0 ? (item.chartValue / chartTotal) * 100 : null;
                return (
                  <div key={item.key} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <dt className="flex items-center gap-2.5 font-medium text-(--foreground)">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span>{item.name}</span>
                    </dt>
                    <dd className="flex items-baseline gap-3 tabular-nums">
                      <span className="font-semibold" style={{ color: item.color }}>{formatCurrency(item.rawValue)}</span>
                      <span className="min-w-12 text-right text-xs text-(--muted)">
                        {share !== null ? `${share.toFixed(1)}%` : '—'}
                      </span>
                    </dd>
                  </div>
                );
              })}
            </dl>
            <p className="mt-3 text-xs text-(--muted)">
              {isLoss
                ? 'Net loss is excluded from the pie slices and shown above.'
                : 'Percentages show each item’s share across Income, Expenses, and Net earnings.'}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
