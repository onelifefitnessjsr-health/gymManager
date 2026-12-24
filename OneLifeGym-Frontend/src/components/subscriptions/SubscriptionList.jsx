// A member's subscriptions: cards on mobile, a table on larger screens.
import { priceText } from '@/utils/plans';
import { formatDate } from '@/utils/dates';
import { statusStyle } from '@/utils/subscriptionDisplay';

const HEADERS = ['Plan', 'Status', 'Amount', 'Extra Days', 'Start', 'End', ''];

function PlanButton({ sub, onSelect }) {
  return (
    <button type="button" aria-haspopup="dialog" onClick={() => onSelect(sub._id)}
      className="min-h-11 text-left font-semibold [overflow-wrap:anywhere] hover:underline underline-offset-4 md:min-h-7">
      {sub.plan}{sub.version != null && ` · v${sub.version}`}
    </button>
  );
}

function SubscriptionAmount({ sub }) {
  if (!Number.isFinite(sub.totalAmount)) return '—';
  return <>{priceText(sub.totalAmount)}{!sub.payment && (sub.source === 'self_registration' ? ' (quote)' : ' (recorded)')}</>;
}

function SubscriptionCard({ sub, onSelect, onEdit, onDelete }) {
  return (
    <div className="border border-gray-100 rounded-xl px-4 py-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <PlanButton sub={sub} onSelect={onSelect} />
        <span className={`shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full ${statusStyle(sub.status)}`}>
          {sub.status}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-gray-600 [overflow-wrap:anywhere]">
        <span><SubscriptionAmount sub={sub} /></span>
        <span>+{sub.extra_days || 0} extra days</span>
        <span>Start <span className="block text-gray-900">{formatDate(sub.start_date)}</span></span>
        <span>End <span className="block text-gray-900">{formatDate(sub.end_date)}</span></span>
      </div>
      <div className="flex gap-2 pt-1">
        <button
          onClick={() => onEdit(sub)}
          className="flex-1 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition cursor-pointer"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(sub)}
          className="flex-1 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition cursor-pointer"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default function SubscriptionList({ subscriptions, onSelect, onEdit, onDelete }) {
  return (
    <>
      {/* Mobile cards */}
      <div className="md:hidden space-y-2">
        {subscriptions.map((sub) => (
          <SubscriptionCard key={sub._id} sub={sub} onSelect={onSelect} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </div>

      {/* Desktop table */}
      <div className="custom-scrollbar hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              {HEADERS.map((h) => (
                <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {subscriptions.map((sub) => (
              <tr key={sub._id} className="hover:bg-gray-50">
                <td className="px-3 py-3 text-gray-900"><PlanButton sub={sub} onSelect={onSelect} /></td>
                <td className="px-3 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${statusStyle(sub.status)}`}>{sub.status}</span>
                </td>
                <td className="px-3 py-3 text-gray-700"><SubscriptionAmount sub={sub} /></td>
                <td className="px-3 py-3 text-gray-700">{sub.extra_days || 0}</td>
                <td className="px-3 py-3 text-gray-700">{formatDate(sub.start_date)}</td>
                <td className="px-3 py-3 text-gray-700">{formatDate(sub.end_date)}</td>
                <td className="px-3 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => onEdit(sub)} className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">Edit</button>
                    <button onClick={() => onDelete(sub)} className="text-xs font-semibold text-red-600 hover:underline cursor-pointer">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
