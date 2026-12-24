export default function TodayBirthdayCard({ member, tone, onClick }) {
  return (
    <button type="button"
      onClick={onClick}
      data-tone={tone}
      className="staff-highlight w-full text-left rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between cursor-pointer hover:opacity-90 transition-opacity gap-4"
    >
      <div className="flex min-w-0 max-w-full items-center gap-4 wrap-anywhere">
        <div className="w-14 h-14 rounded-full border border-gray-200 overflow-hidden bg-(--control) shrink-0">
          {member.image ? (
            <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xl font-semibold text-(--foreground)">
              {member.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-(--foreground) leading-tight">{member.name}</h2>
          <p className="font-bold text-(--muted)">{member.plan || "No Plan"}</p>
        </div>
      </div>
      <div className="shrink-0 rounded-md bg-(--control) px-3 py-1 text-sm font-semibold text-(--foreground)">
        Today
      </div>
    </button>
  );
}
