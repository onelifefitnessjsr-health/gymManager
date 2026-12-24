import { paymentMethodLabels } from '@/config/subscriptions.config';

export default function PaymentMethods({ methods = [] }) {
  const known = methods.filter(row => paymentMethodLabels[row.method]);
  const unknown = methods.reduce((sum, row) => paymentMethodLabels[row.method] ? sum : sum + row.count, 0);
  const leaders = known.filter(row => row.count === known[0].count).map(row => paymentMethodLabels[row.method]);
  return (
    <section className="analytics-card analytics-payments min-w-0 rounded-xl border border-(--edge) p-4 sm:p-5" aria-labelledby="payment-title">
      <h2 id="payment-title" className="text-base font-bold">Payment methods</h2>
      {leaders.length > 0 && (
        <p className="mt-1 text-xs text-(--muted) sm:text-sm">
          <strong className="text-(--foreground)">{new Intl.ListFormat('en').format(leaders)}</strong>
          {leaders.length === 1 ? ' is used most often.' : ' are used most often.'}
        </p>
      )}
      {!methods.length && <p className="mt-3 text-sm text-(--muted)">No payments in this period.</p>}
      <dl className="mt-3 space-y-2.5 text-[13px] sm:text-sm [&_dt]:font-medium">
        {known.map(({ method, count }) => (
          <div key={method} className="grid grid-cols-[6rem_1fr] items-center gap-2">
            <dt>{paymentMethodLabels[method]}</dt>
            <dd className="flex items-center gap-3 font-semibold tabular-nums">
              <span aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#3046a7]">
                <span className={`block h-full rounded-full ${count === known[0].count ? 'bg-(--analytics-lime)' : 'bg-[#c4d2ff]'}`}
                  style={{ width: count / known[0].count * 100 + '%' }}/>
              </span>
              <span className="min-w-6 text-right">{count}</span>
            </dd>
          </div>
        ))}
        {unknown > 0 && <div className="flex justify-between text-(--muted)"><dt>Not recorded</dt><dd>{unknown}</dd></div>}
      </dl>
    </section>
  );
}
