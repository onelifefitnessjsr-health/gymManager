import { UserRoundSearch } from 'lucide-react';
import { displayedSubscription } from '@/utils/dates';

export default function MemberSearchResults({ query, loading, error, results, onSelectMember }) {
  return (
    <div className="custom-scrollbar flex min-h-[30vh] flex-1 flex-col overflow-y-auto p-6">
      {query.trim() === '' ? (
        <div className="m-auto flex max-w-60 flex-col items-center gap-3 text-center">
          <div className="grid size-11 place-items-center rounded-xl border border-(--edge) bg-(--control) text-(--accent)">
            <UserRoundSearch size={22} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="text-sm leading-relaxed text-balance text-(--muted)">
            Search by name, member&nbsp;ID, or phone&nbsp;number.
          </p>
        </div>
      ) : loading ? (
        <div className="text-center text-gray-500 py-4 animate-pulse">Searching...</div>
      ) : error ? (
        <div className="text-center text-red-500 py-4">{error}</div>
      ) : results.length === 0 ? (
        <div className="text-center text-gray-400 py-4">No members found.</div>
      ) : (
        <ul className="divide-y divide-gray-200">
          {results.map(member => (
            <li key={member._id}>
              <button
                type="button"
                className="w-full wrap-anywhere text-left py-3 px-2 hover:bg-gray-100 cursor-pointer rounded transition flex flex-col gap-1"
                onClick={() => onSelectMember(member)}
              >
                <span className="font-semibold text-gray-900">
                  {member.name}{member.serial_no ? <span className="text-gray-500"> ({member.serial_no})</span> : null}
                </span>
                <span className="text-sm text-gray-500">
                  Plan: {displayedSubscription(member)?.plan || 'N/A'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
