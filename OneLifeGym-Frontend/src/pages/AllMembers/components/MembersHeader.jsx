import StaffPageTitle from "@/components/sidebar/StaffPageTitle";
import MembersCounter from "./MembersCounter";

export default function MembersHeader({ filter, count }) {
  return (
    <header className="members-header mb-5 flex flex-wrap items-center justify-between gap-2">
      <StaffPageTitle>All Members</StaffPageTitle>
      <MembersCounter filter={filter} count={count} />
    </header>
  );
}
