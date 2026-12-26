import { MEMBERS_PAGE_SIZE } from "@/api/members";
import MembersList from "./MembersList";
import MembersPagination from "./MembersPagination";

const noMembersByStatus = { active: 'No active members', inactive: 'No inactive members' };

export default function MembersResults({ query, waiting, statusFilter, searchQuery, currentPage, onPageChange, onSelect }) {
  const { data, isLoading, isError, refetch } = query;
  const isSearch = Boolean(searchQuery.trim());

  if (waiting || isLoading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">
          {searchQuery ? 'Searching...' : 'Loading data...'}
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <p role="alert" className="text-center py-8 text-red-700">
        Could not load members.{" "}
        <button type="button" onClick={() => refetch()} className="underline">Retry</button>
      </p>
    );
  }

  const { members = [], totalMembers = 0, totalPages = 1 } = data ?? {};
  if (!members.length && currentPage > 1) {
    return <button className="staff-secondary min-h-11 px-4" onClick={() => onPageChange(1)}>Return to first page</button>;
  }
  if (!members.length) {
    const emptyTitle = noMembersByStatus[statusFilter];
    return (
      <div role="status" className="text-center py-8 text-gray-500">
        <p className="text-lg font-medium">
          {emptyTitle ? emptyTitle + (isSearch ? ' match your search' : '') : 'No members found'}
        </p>
        {isSearch ? <p className="text-sm">Try searching with different keywords or check your spelling.</p>
          : !emptyTitle && <p className="text-sm">Add your first member to get started</p>}
      </div>
    );
  }

  return (
    <>
      <MembersList members={members} onSelect={onSelect} />
      {isSearch && (
        <div className="mt-4 hidden text-center md:block">
          <p className="text-sm text-gray-600">
            Found {totalMembers} member{totalMembers !== 1 ? 's' : ''} for "{searchQuery}"
          </p>
        </div>
      )}

      <MembersPagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalMembers={totalMembers}
        pageSize={MEMBERS_PAGE_SIZE}
        isSearch={isSearch}
        onPageChange={onPageChange}
      />
    </>
  );
}
