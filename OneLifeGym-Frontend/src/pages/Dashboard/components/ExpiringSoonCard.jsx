// "EXPIRING SOON" card: member, plan and days left.
import StatusListCard from "./StatusListCard";

function DaysLeft({ item }) {
  const days = item.days_left + 1;
  return (
    <span className="shrink-0 whitespace-nowrap text-xs sm:text-sm">
      {days === 1 ? "Ends today" : days + " days left"}
    </span>
  );
}

export default function ExpiringSoonCard({ query, onShowAll }) {
  const { data: items = [], isLoading, isError, refetch } = query;
  return (
    <StatusListCard
      title="Expiring soon"
      state="soon"
      items={items}
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
      errorText="Could not load expiring subscriptions."
      empty={<p className="text-xs sm:text-sm">No memberships expire in the next 10 days</p>}
      renderRight={(item) => <DaysLeft item={item} />}
      onShowAll={onShowAll}
    />
  );
}
