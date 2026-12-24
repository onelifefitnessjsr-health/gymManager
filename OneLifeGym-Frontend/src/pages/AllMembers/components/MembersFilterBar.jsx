export default function MembersFilterBar({
  statusFilter, onStatusFilterChange, onAddMember, search, isSearching,
}) {
  const searchInput = search.input;

  return (
    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2 lg:gap-4 mb-4">
      <div className="flex flex-wrap gap-2 sm:gap-3 w-full lg:w-auto shrink-0">
        <select
          aria-label="Membership status"
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          className="staff-page-control border border-gray-300 focus:ring-2 focus:ring-blue-500 grow sm:grow-0"
        >
          <option value="all">All Members</option>
          <option value="active" className="text-green-600">Active Members</option>
          <option value="inactive" className="text-red-600">Inactive Members</option>
        </select>
        <button
          onClick={onAddMember}
          className="staff-primary staff-page-control"
        >
          + Add Member
        </button>
      </div>
      <form onSubmit={search.submit} className="members-search flex min-w-0 gap-2 w-full lg:max-w-md">
        <input
          type="text"
          aria-label="Search members"
          placeholder="Search members"
          title="Search by name, member ID, phone, gender or address"
          value={searchInput}
          maxLength={120} onChange={(event) => search.change(event.target.value)}
          className="staff-page-control border border-gray-300 focus:ring-2 focus:ring-blue-500 flex-1"
        />
        <button
          type="submit"
          disabled={!searchInput.trim() || (isSearching && !search.waiting)}
          className="staff-secondary staff-page-control disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSearching ? 'Searching...' : 'Search'}
        </button>
        {searchInput && (
          <button
            type="button"
            onClick={() => search.change("")}
            aria-label="Clear search"
            className="staff-secondary staff-page-control"
          >
            X
          </button>
        )}
      </form>
    </div>
  );
}
