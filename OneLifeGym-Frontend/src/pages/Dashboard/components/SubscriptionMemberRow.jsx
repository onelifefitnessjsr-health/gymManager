import MemberAvatar from "@/components/members/MemberAvatar";
import SubscriptionBadge from "./SubscriptionBadge";
import { useUser } from "@/app/context/useUser";

import { formatDate } from '@/utils/dates';

export default function SubscriptionMemberRow({ member, expired, onSelect }) {
  const showPersonal = useUser().user?.role === 'admin';
  const subscription = member.subscriptions?.[0];
  const endDate = subscription?.end_date;
  const plan = subscription?.plan || (!expired && member.subscription_plan) || "N/A";

  return (
    <button
      onClick={() => onSelect(member)}
      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 active:bg-gray-100 transition-colors text-left border-b border-gray-100 last:border-0"
    >
      <MemberAvatar image={member.image} name={member.name} />

      {/* name + meta */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="font-semibold text-gray-900 text-sm truncate">{member.name}</span>
          {showPersonal && member.serial_no && (
            <span className="text-[11px] text-gray-400 font-medium flex-shrink-0">#{member.serial_no}</span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <span className="text-xs text-gray-500 [overflow-wrap:anywhere]">{plan}</span>
          {showPersonal && member.phone_number && (
            <>
              <span className="text-(--muted) text-xs">·</span>
              <span className="text-xs text-gray-500">{member.phone_number}</span>
            </>
          )}
          {expired && endDate && (
            <>
              <span className="text-(--muted) text-xs">·</span>
              <span className="text-xs text-gray-400">Expired {formatDate(endDate)}</span>
            </>
          )}
        </div>
      </div>

      <SubscriptionBadge expired={expired} subscription={subscription} />
    </button>
  );
}
