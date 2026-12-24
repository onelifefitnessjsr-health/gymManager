import { gymTimeLabels } from '@/config/member.config';
import { formatDate } from '@/utils/dates';
// One pending registration: header row (avatar, name, contact, Approve) that
// expands to the full registration and subscription details plus Reject.

import { priceText, termText } from '@/utils/plans';

function ChevronIcon({ open }) {
  return (
    <svg
      className={`w-5 h-5 text-gray-400 shrink-0 ${open ? 'rotate-180' : ''}`}
      fill="none" stroke="currentColor" viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
}

function DetailRow({ label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div className="flex flex-col gap-0.5 py-2.5 border-b border-gray-100 last:border-0">
      <span className="text-xs font-medium text-gray-400">{label}</span>
      <span className="text-sm text-gray-800 font-medium [overflow-wrap:anywhere]">{value}</span>
    </div>
  );
}

const formatTime = (dateStr) => new Date(dateStr).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });

export default function ApprovalRequestCard({ request: req, isOpen, onToggle, onApprove, onReject, onEditMember }) {
  const initials = req.name ? req.name.charAt(0).toUpperCase() : 'U';
  const stop = (fn) => (e) => { e.stopPropagation(); fn(); };

  return (
    <div className="bg-(--panel) rounded-2xl border border-gray-200 shadow-sm overflow-hidden transition-shadow duration-200 hover:shadow-md">
      {/* Card header — always visible, clickable to expand */}
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
        className="w-full flex items-center gap-3 px-4 py-4 sm:px-5 text-left focus:outline-none cursor-pointer"
      >
        {req.image ? (
          <img src={req.image} alt={req.name} className="h-11 w-11 flex-shrink-0 rounded-full object-cover" />
        ) : (
          <div className="h-11 w-11 flex-shrink-0 rounded-full bg-gray-100 flex items-center justify-center text-gray-700 font-bold text-lg">
            {initials}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <p className="text-base font-semibold text-gray-900 truncate">{req.name || 'Unknown User'}</p>
          <p className="text-sm text-gray-500 truncate">
            {req.phone_number || req.email || '—'}
          </p>
          {req.createdAt && (
            <p className="text-xs text-gray-400 mt-0.5">
              {formatDate(req.createdAt)} · {formatTime(req.createdAt)}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={onApprove}
            className="px-3 py-2 staff-primary text-xs"
          >
            Approve
          </button>
          <ChevronIcon open={isOpen} />
        </div>
      </div>

      {/* Expandable details */}
      <div
        hidden={!isOpen} inert={!isOpen} className={`overflow-hidden transition-all duration-300 ease-in-out ${
          isOpen ? 'opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 sm:px-5 pb-4 border-t border-gray-100">
          <div className="flex flex-wrap items-center justify-between gap-2 mt-3 mb-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Registration Details</p>
            <div className="flex items-center gap-2">
              <button
                onClick={stop(onEditMember)}
                className="staff-secondary min-h-9 px-3 py-1 text-xs"
              >
                Edit Member
              </button>

            </div>
          </div>
          <DetailRow label="Full Name"      value={req.name} />
          <DetailRow label="Email"          value={req.email} />
          <DetailRow label="Phone"          value={req.phone_number} />
          <DetailRow label="Date of Birth"  value={formatDate(req.dob, '')} />
          <DetailRow label="Gender"         value={req.gender} />
          <DetailRow label="Gym time" value={gymTimeLabels[req.gym_time]} />
          <DetailRow label="Address"        value={req.address} />
          <DetailRow label="Requested On"   value={req.createdAt ? `${formatDate(req.createdAt)} at ${formatTime(req.createdAt)}` : null} />

          <DetailRow label="Requested plan" value={req.requestedPlan
            ? req.requestedPlan.plan + ' · ' + priceText(req.requestedPlan.price) + ' · ' + termText(req.requestedPlan)
            : 'Choose a plan during approval'}/>
          {onReject && <button
            onClick={onReject}
            className="mt-4 w-full py-2.5 text-red-700 bg-red-50 border border-red-100 hover:bg-red-100 hover:text-red-800 rounded-xl text-sm font-medium transition-colors cursor-pointer"
          >
            Reject
          </button>}
        </div>
      </div>
    </div>
  );
}
