import { useRef } from 'react';
import { Search, X } from 'lucide-react';

export default function MembersFilterBar({
  statusFilter, onStatusFilterChange, onAddMember, search, isSearching,
}) {
  const inputRef = useRef(null);
  const searchInput = search.input;

  function clearSearch() {
    search.change('');
    inputRef.current?.focus();
  }

  return (
    <div className="members-toolbar flex flex-col lg:flex-row justify-between items-start lg:items-center gap-2 lg:gap-4 mb-4">
      <div className="members-filter-actions flex flex-wrap gap-2 sm:gap-3 w-full lg:w-auto shrink-0">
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
          className="staff-primary staff-page-control [--primary:#2563eb] [--primary-hover:#1d4ed8] [--primary-foreground:#ffffff]"
        >
          + Add Member
        </button>
      </div>
      <form role="search" onSubmit={search.submit} className="members-search relative flex min-w-0 gap-2 w-full lg:max-w-md">
        <input
          ref={inputRef}
          type="text"
          inputMode="search"
          enterKeyHint="search"
          aria-label="Search members"
          placeholder="Search members"
          title="Search by name, member ID, phone, gender or address"
          value={searchInput}
          maxLength={120} onChange={(event) => search.change(event.target.value)}
          className="members-search-input staff-page-control border border-gray-300 focus:ring-2 focus:ring-blue-500 flex-1"
        />
        <button
          type="submit"
          disabled={!searchInput.trim() || (isSearching && !search.waiting)}
          aria-label={isSearching ? 'Searching' : 'Search'}
          className="members-search-submit staff-primary staff-page-control disabled:opacity-50 disabled:cursor-not-allowed [--primary:#2563eb] [--primary-hover:#1d4ed8] [--primary-foreground:#ffffff]"
        >
          <Search size={18} aria-hidden="true" className="md:hidden" />
          <span className="hidden md:inline">{isSearching ? 'Searching...' : 'Search'}</span>
        </button>
        {searchInput && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Clear search"
            className="members-search-clear staff-secondary staff-page-control"
          >
            <X size={18} aria-hidden="true" className="md:hidden" />
            <span className="hidden md:inline">X</span>
          </button>
        )}
      </form>
    </div>
  );
}
