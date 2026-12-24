import { Gift } from "lucide-react";
import TodayBirthdayCard from "./TodayBirthdayCard";
import UpcomingBirthdays from "./UpcomingBirthdays";

const tones = ["blue", "mint", "violet", "sky"];

export default function BirthdayList({ birthdays, onSelect }) {
  const { todayBirthdays, paginatedMembers } = birthdays;
  if (!todayBirthdays.length && !paginatedMembers.length) {
    return (
      <div className="bg-(--panel) border border-gray-200 rounded-2xl p-8 sm:p-12 text-center mt-6">
        <div className="w-20 h-20 bg-gray-50 border-2 border-(--edge) rounded-full flex items-center justify-center mx-auto mb-4">
          <Gift className="w-10 h-10 text-(--foreground)" />
        </div>
        <h3 className="text-lg sm:text-xl font-semibold text-(--foreground) mb-2">No birthdays found</h3>
        <p className="text-sm sm:text-base text-gray-600 font-medium">Try adjusting your filter settings.</p>
      </div>
    );
  }

  return (
    <>
      {todayBirthdays.length > 0 && (
        <div className="flex flex-col gap-4 mb-8">
          {todayBirthdays.map((member, index) => (
            <TodayBirthdayCard
              key={member._id || index}
              member={member}
              tone={tones[index % tones.length]}
              onClick={() => onSelect(member)}
            />
          ))}
        </div>
      )}
      {paginatedMembers.length > 0 && <UpcomingBirthdays birthdays={birthdays} onSelect={onSelect} />}
    </>
  );
}
