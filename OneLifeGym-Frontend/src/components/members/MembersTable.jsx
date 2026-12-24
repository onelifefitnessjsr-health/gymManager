// Desktop table of members (image, name, plan, days left, phone).
// Used by the admin dashboard ("recent members") and the All Members page.
//
// renderDaysLeft(member) decides what the "Days Left" cell shows.

import { displayedSubscription } from '@/utils/dates';

const HEADERS = ["Image", "Name", "Subscription plan", "Days left", "Phone number"];

export function MemberAvatar({ member }) {
  return member.image ? (
    <img src={member.image} alt={member.name} className="w-10 h-10 rounded-full object-cover" />
  ) : (
    <div className="member-avatar-placeholder w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11a4 4 0 100-8 4 4 0 000 8z" />
      </svg>
    </div>
  );
}

export default function MembersTable({ members, onSelect, renderDaysLeft, getKey = (m) => m._id }) {
  return (
    <table className="staff-members-table w-full">
      <thead>
        <tr>
          {HEADERS.map((h) => (
            <th key={h} className="px-4 py-3 text-left">{h}</th>
          ))}
        </tr>
      </thead>
      {/* Separator line under table headers */}
      <tbody>
        <tr>
          <td colSpan={5}>
            <div className="border-b border-gray-300 w-full"></div>
          </td>
        </tr>
        {members.map((member, idx) => (
          <tr
            key={getKey(member, idx)}
            className="cursor-pointer border-b border-gray-200 hover:bg-gray-50 focus-within:bg-gray-50"
            onClick={() => onSelect(member)}
          >
            <td className="px-4 py-3 text-left text-gray-900">
              <MemberAvatar member={member} />
            </td>
            <td className="px-4 py-3 text-left text-gray-900">
              <button
                type="button"
                className="cursor-pointer text-left wrap-anywhere font-medium hover:underline focus-visible:underline"
                aria-label={`View ${member.name}`}
              >
                {member.name}
              </button>
            </td>
            <td className="px-4 py-3 text-left text-gray-900 wrap-anywhere">{displayedSubscription(member)?.plan || "N/A"}</td>
            <td className="px-4 py-3 text-left text-gray-900">{renderDaysLeft(member)}</td>
            <td className="px-4 py-3 text-left text-gray-900">{member.phone_number || "N/A"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
