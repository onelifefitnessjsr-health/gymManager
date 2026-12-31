import MemberAvatar from '@/components/members/MemberAvatar';
import SheetModal from '@/components/ui/SheetModal';
import { paymentMethodLabels } from '@/config/subscriptions.config';
import { formatDate } from '@/utils/dates';
import { priceText, termText } from '@/utils/plans';
import { statusStyle } from '@/utils/subscriptionDisplay';

function DetailRows({ rows, total }) {
  return (
    <dl className="space-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-2">
          <dt className="text-(--muted)">{label}</dt>
          <dd className="text-right font-medium tabular-nums [overflow-wrap:anywhere]">{value}</dd>
        </div>
      ))}
      {total && (
        <div className="flex justify-between gap-2 border-t border-(--edge) pt-2 font-bold">
          <dt>{total.label}</dt>
          <dd className="text-right tabular-nums [overflow-wrap:anywhere]">{total.value}</dd>
        </div>
      )}
    </dl>
  );
}

export default function SubscriptionDetails({ subscription: sub, member, onClose }) {
  const imported = sub.source === 'fitboat';
  const totalLabel = imported ? 'Paid in FitBoat' : sub.payment ? 'Total paid' : sub.source === 'self_registration' ? 'Quoted total' : 'Recorded total';
  const payment = [
    ['Plan price', Number.isFinite(sub.price) ? priceText(sub.price) : '—'],
    ['Discount', sub.discount > 0 ? '−' + priceText(sub.discount) : priceText(0)],
    ['Registration fee', priceText(sub.registrationFee ?? 0)],
    ...(sub.payment || !imported ? [
      ['Purchase date', formatDate(sub.payment?.date)],
      ['Payment method', paymentMethodLabels[sub.payment?.method] || '—'],
    ] : []),
  ];
  const validity = [
    ['Start date', formatDate(sub.start_date)],
    ['Expiry date', formatDate(sub.end_date)],
    ['Plan duration', sub.duration && sub.unit ? termText(sub) : '—'],
    ['Extra days', sub.extra_days ?? 0],
  ];

  return (
    <SheetModal title="Subscription details" onClose={onClose} closeOnBackdrop lockScroll>
      <div className="custom-scrollbar min-h-0 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-5">
        <div className="flex flex-col items-center gap-2 text-center">
          <MemberAvatar large image={member.image} name={member.name} />
          <p className="text-lg font-semibold [overflow-wrap:anywhere]">{member.name}</p>
        </div>
        <div className="space-y-1 rounded-xl bg-(--control) p-3 text-center">
          <h3 className="text-lg font-bold">{sub.plan}</h3>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            {sub.version != null && <span className="text-(--muted)">Version {sub.version}</span>}
            <span className={`rounded-full px-2 py-0.5 font-semibold ${statusStyle(sub.status)}`}>{sub.status}</span>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <section className="rounded-xl border border-(--edge) p-3">
            <h4 className="mb-3 text-sm font-bold">Payment</h4>
            {imported && !Number.isFinite(sub.totalAmount)
              ? <p className="text-sm text-(--muted)">No payment details imported.</p>
              : <DetailRows rows={payment}
                  total={{ label: totalLabel, value: Number.isFinite(sub.totalAmount) ? priceText(sub.totalAmount) : '—' }} />}
          </section>
          <section className="rounded-xl border border-(--edge) p-3">
            <h4 className="mb-3 text-sm font-bold">Validity</h4>
            <DetailRows rows={validity} />
          </section>
        </div>
      </div>
    </SheetModal>
  );
}
