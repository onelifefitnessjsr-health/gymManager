import { Award, UserCheck } from 'lucide-react';
import { formatCurrency } from '@/utils/financeFormat';
import PaymentMethods from './PaymentMethods';

export default function FinanceSummaryCards({ data }) {
  return (
    <div className="grid gap-3 md:grid-cols-[2fr_3fr] md:gap-4">
      <div className="grid min-w-0 grid-cols-2 gap-3 md:grid-cols-1">
        <div data-tone="blue" className="staff-highlight analytics-metric rounded-xl p-3 sm:p-4">
          <h2 className="flex items-center justify-between gap-1 text-xs font-medium text-(--muted) sm:text-sm">
            Total subscriptions <UserCheck size={18} className="hidden text-(--tone) sm:block" aria-hidden="true"/>
          </h2>
          <p className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{data.subscriptions}</p>
        </div>
        <div data-tone="sky" className="staff-highlight analytics-metric rounded-xl p-3 sm:p-4">
          <h2 className="flex items-center justify-between gap-1 text-xs font-medium text-(--muted) sm:text-sm">
            Top plan <Award size={18} className="hidden text-(--tone) sm:block" aria-hidden="true"/>
          </h2>
          <p className="mt-1 wrap-anywhere text-sm font-bold sm:text-lg">{data.topPlan || '—'}</p>
          {data.topPlan && data.topPlanRevenue != null && <p className="wrap-anywhere text-xs text-(--muted) sm:text-sm">{formatCurrency(data.topPlanRevenue)}</p>}
        </div>
      </div>
      <PaymentMethods methods={data.paymentMethods}/>
    </div>
  );
}

