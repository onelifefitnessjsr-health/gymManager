// Panel under the toolbar: the first 6 members (table on desktop, cards on
// mobile) and a "Show All Members →" link when there are more.
import RecentMembersSkeleton from "./RecentMembersSkeleton";
import { membershipLabel as daysLeftCell } from "@/utils/dates";
import MembersTable from "@/components/members/MembersTable";
import MemberCard from "@/components/members/MemberCard";

const VISIBLE = 6;

export default function RecentMembers({ query, onSelectMember, onShowAll }) {
  const members = query.data?.members ?? [];
  const { isLoading, isError, refetch } = query;
  const visible = members.slice(0, VISIBLE);

  return (
    <div className="dashboard-panel dashboard-recent rounded-b-2xl px-3 py-4 sm:p-6">
      <div className="w-full overflow-x-auto">
        {isLoading ? (
          <RecentMembersSkeleton />
        ) : isError ? (
          <p role="alert" className="py-8 text-center text-sm text-red-700">Could not load members. <button type="button" onClick={() => refetch()} className="underline">Retry</button></p>
        ) : members.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p className="text-lg font-medium">No members found</p>
            <p className="text-sm">Add your first member to get started</p>
          </div>
        ) : (
          <>
            <div className="hidden sm:block">
              <MembersTable members={visible} onSelect={onSelectMember} renderDaysLeft={daysLeftCell} getKey={(m, idx) => idx} />
            </div>
            <div className="dashboard-contacts sm:hidden space-y-2">
              {visible.map((member, idx) => (
                <MemberCard key={idx} member={member} onClick={() => onSelectMember(member)} />
              ))}
            </div>
          </>
        )}

        {members.length > VISIBLE && (
          <div className="text-right mt-4">
            <button
              className="text-sm text-(--accent) hover:text-gray-800 hover:underline cursor-pointer font-medium"
              onClick={onShowAll}
            >
              Show All Members →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
