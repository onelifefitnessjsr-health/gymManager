// Previous / "Page n of m" / Next under the upcoming-birthdays grid.
const BTN = "px-3 py-2 staff-secondary text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors";

export default function BirthdaysPagination({ currentPage, totalPages, onPrev, onNext }) {
  return (
    <div className="flex items-center justify-center mt-8 gap-2 sm:gap-4">
      <button onClick={onPrev} disabled={currentPage === 1} className={BTN}>
        Previous
      </button>
      <span className="text-xs sm:text-sm font-medium text-(--foreground)">
        Page {currentPage} of {totalPages}
      </span>
      <button onClick={onNext} disabled={currentPage === totalPages} className={BTN}>
        Next
      </button>
    </div>
  );
}
