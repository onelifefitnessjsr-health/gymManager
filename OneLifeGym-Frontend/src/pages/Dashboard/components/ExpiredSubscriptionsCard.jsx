// "SUBSCRIPTION EXPIRED" card: member, plan and the date it ended.
import StatusListCard from "./StatusListCard";

import { formatDate } from '@/utils/dates';

const fmtEndDate = item => item.subscriptions[0]?.end_date ? formatDate(item.subscriptions[0].end_date) : 'N/A';

export default function ExpiredSubscriptionsCard({ query, onShowAll }) {
  const { data: items = [], isLoading, isError, refetch } = query;
  return (
    <StatusListCard
      title="Subscription expired"
      state="expired"
      items={items}
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
      errorText="Could not load expired subscriptions."
      empty={
        <div>
          <p className="text-xs sm:text-sm">No expired subscriptions</p>

        </div>
      }
      renderRight={(item) => <span className="shrink-0 whitespace-nowrap text-xs sm:text-sm">{fmtEndDate(item)}</span>}
      onShowAll={onShowAll}
    />
  );
}
