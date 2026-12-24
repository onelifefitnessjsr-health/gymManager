import UpcomingBirthdayCard from "./UpcomingBirthdayCard";
import BirthdaysPagination from "./BirthdaysPagination";

export default function UpcomingBirthdays({ birthdays, onSelect }) {
  const { paginatedMembers, currentPage, totalPages, setPage } = birthdays;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {paginatedMembers.map((member, index) => (
          <UpcomingBirthdayCard
            key={member._id || index}
            member={member}
            isActive={member.active}
            status={member.daysUntil === 0 ? "Today" : member.daysUntil === 1 ? "Tomorrow" : member.daysUntil + " days left"}
            onClick={() => onSelect(member)}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <BirthdaysPagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPrev={() => setPage((p) => Math.max(1, p - 1))}
          onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
        />
      )}
    </>
  );
}
