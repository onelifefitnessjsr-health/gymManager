import { gymDay } from "@/utils/plans";

const daysExpiredCount = (endDate) => {
  if (!endDate) return 0;
  return Math.ceil((new Date(gymDay()) - new Date(endDate)) / (1000 * 60 * 60 * 24));
};

const daysLeftLabel = (days) => {
  if (days === 0) return 'Today';
  return `${days + 1}d left`;
};

export default function SubscriptionBadge({ subscription, expired }) {
  const days = expired
    ? daysExpiredCount(subscription?.end_date)
    : -daysExpiredCount(subscription?.end_date);
  return (
    <span className="shrink-0 rounded-full bg-(--control) px-2.5 py-1 text-xs font-semibold tabular-nums text-(--foreground)">
      {expired ? `${days}d ago` : daysLeftLabel(days)}
    </span>
  );
}
