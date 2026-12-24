import { useState } from "react";
import ShowMemberModal from "@/components/members/ShowMemberModal";
import Spinner from "@/components/ui/Spinner";
import { useBirthdays } from "./hooks/useBirthdays";
import BirthdayHeader from "./components/BirthdayHeader";
import BirthdayList from "./components/BirthdayList";

export default function Birthdays() {
  const birthdays = useBirthdays();
  const [selectedMember, setSelectedMember] = useState(null);
  const { filterType, changeFilter, getBirthdayList, isBirthdayLoading, birthdayError } = birthdays;

  return (
    <div className="w-full overflow-x-hidden relative z-10 px-6 pb-4 sm:px-8 sm:pb-8">
      <div className="w-full max-w-5xl mx-auto">
        <ShowMemberModal
          isOpen={Boolean(selectedMember)}
          onClose={() => setSelectedMember(null)}
          member={selectedMember}
        />
        <BirthdayHeader filter={filterType} onFilterChange={changeFilter} />
        {isBirthdayLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Spinner size="lg" />
            <p className="text-gray-500 mt-4 animate-pulse font-medium">Loading celebrations...</p>
          </div>
        ) : birthdayError ? (
          <div role="alert" className="bg-(--panel) border border-red-200 rounded-2xl p-8 text-center text-red-700">
            Could not load birthdays.{" "}
            <button type="button" onClick={getBirthdayList} className="underline">Retry</button>
          </div>
        ) : (
          <BirthdayList birthdays={birthdays} onSelect={setSelectedMember} />
        )}
      </div>
    </div>
  );
}
