import { useState } from 'react';
import { useUser } from '@/app/context/useUser';
import { useFinanceSummary } from '@/api/finance';
import EarningsSummary from '@/components/finance/EarningsSummary';
import FinancialBreakdownChart from '@/components/finance/FinancialBreakdownChart';
import AnalyticsHeader from './components/AnalyticsHeader';
import FinanceSummaryCards from './components/FinanceSummaryCards';
import MemberBreakdown from './components/MemberBreakdown';
import TransactionsTable from './components/TransactionsTable';
import CenteredMessage from './components/CenteredMessage';
import './Analytics.css';

export default function Analytics() {
  const [filter, setFilter] = useState({ period: 'current_month' });
  const { user } = useUser();
  const finance = useFinanceSummary(filter);

  if (user?.role !== 'admin') {
    return <CenteredMessage>Only admins can view Analytics.</CenteredMessage>;
  }

  return (
    <div className="analytics-page mx-auto max-w-5xl px-6 pb-8 sm:px-8">
      <AnalyticsHeader filter={filter} onChange={setFilter}/>
      {finance.isPending && <p role="status" className="mb-5 text-sm">Loading financial summary…</p>}
      {finance.isError && (
        <p role="alert" className="mb-5 text-sm text-red-700">
          Could not load the financial summary. <button className="underline" onClick={() => finance.refetch()}>Retry</button>
        </p>
      )}
      {!finance.isError && finance.data && <>
        <EarningsSummary data={finance.data}/>
        <FinanceSummaryCards data={finance.data}/>
        <FinancialBreakdownChart data={finance.data}/>
      </>}
      <MemberBreakdown/>
      <TransactionsTable key={`${filter.period}:${filter.start || ''}:${filter.end || ''}`} filter={filter}/>
    </div>
  );
}

