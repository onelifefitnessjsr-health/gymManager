import { useState } from "react";
import { useOutletContext } from 'react-router-dom';
import { useMemberSearch } from '@/components/members/useMemberSearch';
import { useMembersList } from '@/api/members';
import ShowMemberModal from "@/components/members/ShowMemberModal";
import MembersHeader from "./components/MembersHeader";
import MembersFilterBar from "./components/MembersFilterBar";
import MembersResults from "./components/MembersResults";
import "./AllMembers.css";

export default function AllMembers() {
  const [selectedMember, setSelectedMember] = useState(null);
  const { openAddMember } = useOutletContext();
  const search = useMemberSearch();
  const [statusFilter, setStatusFilter] = useState("all");
  const query = useMembersList({
    page: search.page, filter: statusFilter, search: search.term, enabled: !search.waiting,
  });

  function changeFilter(filter) {
    setStatusFilter(filter);
    search.setPage(1);
  }

  return (
    <div className="all-members-page flex min-h-screen">
      <div className="flex-1 px-4 sm:px-6 pb-3 sm:pb-6 overflow-x-hidden">
        <div className="max-w-full">
          <MembersHeader filter={statusFilter} count={search.waiting || query.isPending || query.isError ? "—" : (query.data?.totalMembers ?? 0)} />
          <MembersFilterBar
            statusFilter={statusFilter}
            onStatusFilterChange={changeFilter}
            onAddMember={openAddMember}
            search={search}
            isSearching={query.isFetching && Boolean(search.term)}
          />
          <MembersResults
            query={query}
            statusFilter={statusFilter} searchQuery={search.term} waiting={search.waiting}
            currentPage={search.page}
            onPageChange={search.setPage}
            onSelect={setSelectedMember}
          />
          <ShowMemberModal
            isOpen={Boolean(selectedMember)}
            onClose={() => setSelectedMember(null)}
            member={selectedMember}
          />
        </div>
      </div>
    </div>
  );
}
