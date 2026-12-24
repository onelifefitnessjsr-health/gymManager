// Small card in the upcoming-birthdays grid; greyed out for inactive members.
export default function UpcomingBirthdayCard({ member, isActive, status, onClick }) {
  return (
    <button type="button"
      onClick={onClick}
      className={`${isActive ? 'bg-(--panel) border-gray-200 hover:bg-gray-50' : 'bg-transparent border-gray-200 text-(--muted) hover:bg-gray-50'} w-full text-left border rounded-xl p-4 flex items-center justify-between transition-colors cursor-pointer gap-3`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-full border border-gray-500/50 overflow-hidden bg-gray-100 shrink-0">
          {member.image ? (
            <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-bold text-(--foreground) text-sm">
              {member.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-semibold truncate" title={member.name}>{member.name}</h3>
          <p className="text-xs font-semibold text-gray-500 truncate">{member.plan || "No Plan"}</p>
        </div>
      </div>
      <div className="text-xs font-bold border border-gray-500/30 bg-gray-50 px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0">
        {status}
      </div>
    </button>
  );
}
