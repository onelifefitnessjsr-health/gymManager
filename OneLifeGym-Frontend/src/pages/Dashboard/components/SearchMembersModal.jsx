import { useMembersList } from '@/api/members';
import { useMemberSearch } from '@/components/members/useMemberSearch';
import SheetModal from '@/components/ui/SheetModal';
import MemberSearchResults from './MemberSearchResults';

export default function SearchMembersModal({ onClose, onSelectMember }) {
  const search = useMemberSearch();
  const query = useMembersList({ search: search.term, page: search.page,
    enabled: Boolean(search.term) && !search.waiting });
  const pages = query.data?.totalPages || 1;
  return (
    <SheetModal title="Search Members" onClose={onClose}>
      <form onSubmit={search.submit} className="p-4 border-b border-(--edge) shrink-0">
        <input type="text" inputMode="search" enterKeyHint="search" aria-label="Search members" maxLength={120}
          className="w-full p-3 border border-(--edge) rounded-md"
          placeholder="Name, ID, phone, gender or address"
          value={search.input} onChange={event => search.change(event.target.value)} autoFocus/>
      </form>
      <MemberSearchResults query={search.input}
        loading={search.waiting || query.isPending}
        error={query.isError ? 'Could not search members.' : ''}
        results={query.data?.members || []} onSelectMember={onSelectMember}/>
      {!search.waiting && search.term && (pages > 1 || search.page > 1) && (
        <div className="flex items-center justify-between p-3 border-t border-(--edge) text-sm">
          <button className="staff-secondary min-h-10 px-3" disabled={search.page === 1}
            onClick={() => search.setPage(search.page - 1)}>Previous</button>
          <span>Page {search.page} of {pages}</span>
          <button className="staff-secondary min-h-10 px-3" disabled={search.page >= pages}
            onClick={() => search.setPage(search.page + 1)}>Next</button>
        </div>
      )}
      {query.isError && <button className="staff-secondary min-h-10 m-3" onClick={() => query.refetch()}>Retry</button>}
    </SheetModal>
  );
}
