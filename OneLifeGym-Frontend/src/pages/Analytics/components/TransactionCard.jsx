import { ChevronDown } from 'lucide-react';
import { formatCurrency } from '@/utils/financeFormat';
import { formatDate } from '@/utils/dates';
import { paymentMethodLabels } from '@/config/subscriptions.config';

export default function TransactionCard({ record }) {
  return (
    <details className="group even:bg-(--transaction-alternate)">
      <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-center gap-2 px-3 py-3 hover:bg-(--transaction-hover) focus-visible:outline-offset-[-3px] sm:px-4 [&::-webkit-details-marker]:hidden">
        <span className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,auto)] items-baseline gap-x-2 gap-y-1 wrap-anywhere text-[13px] sm:text-sm">
          <strong>{record.memberName}</strong>
          <span className="text-right font-bold tabular-nums text-(--transaction-amount)">{formatCurrency(record.amount)}</span>
          <span className="text-xs text-(--muted)">{record.plan || '—'}</span>
          <span className="text-right text-xs text-(--muted)">{paymentMethodLabels[record.method] || '—'}</span>
          <span className="col-span-2 text-xs text-(--muted)">{formatDate(record.date)}</span>
        </span>
        <ChevronDown size={16} className="text-(--muted) group-open:rotate-180" aria-hidden="true"/>
      </summary>
      <dl className="space-y-1.5 bg-(--transaction-detail) px-3 py-3 text-xs sm:px-4">
        <div className="flex gap-3"><dt className="w-20 shrink-0 font-semibold text-(--muted)">Member ID</dt><dd className="wrap-anywhere">{record.memberRollNo}</dd></div>
        <div className="flex gap-3"><dt className="w-20 shrink-0 font-semibold text-(--muted)">Description</dt><dd className="wrap-anywhere">{record.description || '—'}</dd></div>
      </dl>
    </details>
  );
}
