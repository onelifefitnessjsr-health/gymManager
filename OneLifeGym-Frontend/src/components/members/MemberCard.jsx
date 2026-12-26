/**
 * MemberCard — Bordered Media Object Card (mobile only)
 *
 * Props:
 *   member  — member object from API
 *   onClick — fires when the card is clicked
 *   label   — optional string shown on the right instead of days_left
 *             (e.g. "12d ago" for expired members)
 */

const Avatar = ({ image, name }) => {
  if (image) {
    return (
      <img
        src={image}
        alt={name}
        className="member-card-avatar w-12 h-12 rounded-full object-cover flex-shrink-0 border border-gray-200"
      />
    );
  }
  const initials = name
    ? name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : "?";
  return (
    <div className="member-card-avatar member-avatar-placeholder w-12 h-12 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center flex-shrink-0">
      <span className="text-sm font-bold text-gray-500">{initials}</span>
    </div>
  );
};

import { displayedSubscription, membershipLabel } from '@/utils/dates';

export default function MemberCard({ member, onClick, label }) {
  const plan = displayedSubscription(member)?.plan;
  const rightText = label ?? membershipLabel(member);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`View ${member.name}`}
      className="w-full text-left flex items-center gap-3 bg-(--panel) border border-gray-200 rounded-xl px-4 py-3 cursor-pointer active:bg-gray-50 hover:border-gray-300 transition-colors"
    >
      <Avatar image={member.image} name={member.name} />

      <div className="member-card-details flex-1 min-w-0">
        <div className="member-card-identity flex items-baseline gap-1.5 min-w-0">
          <span className="member-card-name font-semibold text-gray-900 text-sm truncate leading-tight">
            {member.name}
          </span>
          {member.serial_no && (
            <span className="member-card-id text-[11px] text-gray-400 font-medium flex-shrink-0">
              #{member.serial_no}
            </span>
          )}
        </div>
        <div className="member-card-plan mt-0.5">
          {plan ? (
            <span className="text-xs text-gray-500 [overflow-wrap:anywhere]">{plan}</span>
          ) : (
            <span className="text-xs text-gray-400 italic">No active plan</span>
          )}
        </div>
      </div>

      <div className="member-card-status-column flex-shrink-0 text-right">
        <span className="member-card-status text-sm font-bold text-gray-700 tabular-nums whitespace-nowrap">
          {rightText}
        </span>
      </div>
    </button>
  );
}
