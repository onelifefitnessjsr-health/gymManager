import { displayedSubscription } from '@/utils/dates';

export default function MemberSearchResults({ query, loading, error, results, onSelectMember }) {
  return (
    <div className="p-6 overflow-y-auto custom-scrollbar flex-1" style={{ minHeight: '30vh' }}>
      {query.trim() === '' ? (
        <div className="text-center text-gray-400 py-8 text-lg select-none">
          🔍 <span className="font-semibold">Enter something to search for members!</span>
          <div className="text-sm text-(--muted) mt-1">Try typing a name, member ID, or phone number.</div>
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
