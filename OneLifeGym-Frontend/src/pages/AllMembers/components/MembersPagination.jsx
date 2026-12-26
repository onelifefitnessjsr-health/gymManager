// "Showing X to Y of Z members" + Previous / Page n of m / Next.
export default function MembersPagination({ currentPage, totalPages, totalMembers, pageSize, isSearch, onPageChange }) {
  const from = totalMembers === 0 ? 0 : ((currentPage - 1) * pageSize) + 1;
  const to = Math.min(currentPage * pageSize, totalMembers);
  return (
    <div className="members-pagination mt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
      <div className="text-xs sm:text-sm text-gray-700 text-center sm:text-left">
        Showing {from} to {to} of {totalMembers}{isSearch ? ' matching' : ''} members
      </div>
      <div className="members-page-controls flex items-center space-x-2">
        <button
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          disabled={currentPage === 1}
          className="px-2 sm:px-3 py-1 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer text-xs sm:text-sm"
        >
          Previous
        </button>
        <span className="px-2 sm:px-3 py-1 text-xs sm:text-sm text-gray-700">
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="px-2 sm:px-3 py-1 border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer text-xs sm:text-sm"
        >
          Next
        </button>
      </div>
    </div>
  );
}
