import MemberCard from "@/components/members/MemberCard";
import MembersTable from "@/components/members/MembersTable";
import { membershipLabel as daysLeftCell } from "@/utils/dates";

export default function MembersList({ members, onSelect }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden w-full overflow-x-auto md:block">
        <MembersTable members={members} onSelect={onSelect} renderDaysLeft={daysLeftCell} />
      </div>

      {/* Mobile rows */}
      <div className="members-cards md:hidden">
        {members.map((member) => (
          <MemberCard key={member._id} member={member} onClick={() => onSelect(member)} />
        ))}
      </div>
    </>
  );
}
