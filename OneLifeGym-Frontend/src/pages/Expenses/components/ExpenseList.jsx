import { Pencil } from 'lucide-react';
import { formatCurrency } from '@/utils/financeFormat';
import { formatDate } from '@/utils/dates';

export default function ExpenseList({ data, edit, page, setPage }) {
  const columns = 'md:grid-cols-[7rem_1fr_1.5fr_10rem] md:gap-4';
  return (
    <section aria-label="Expense history" className="overflow-hidden rounded-2xl border border-zinc-200 bg-(--panel)">
      <div className={'hidden rounded-t-2xl bg-zinc-100 px-5 py-3 text-sm font-medium text-zinc-600 md:grid ' + columns}>
        <span>Date</span><span>Name</span><span>Description</span><span className="text-right">Amount</span>
      </div>
      {!data.rows.length && <p className="p-8 text-center text-zinc-600">{page === 1 ? 'No expenses for this month.' : 'No more expenses.'}</p>}
      {data.rows.map(row => {
        const amount = formatCurrency(row.amount);
        const dateId = `expense-date-${row._id}`;
        const descriptionId = `expense-description-${row._id}`;

        return (
          <button key={row._id} type="button" aria-label={`Edit ${row.name}, ${amount}`}
            aria-describedby={row.description ? `${dateId} ${descriptionId}` : dateId}
            onClick={() => edit(row)} className={'expense-row grid w-full items-start border-t border-zinc-100 px-5 py-4 text-left text-sm wrap-anywhere hover:bg-zinc-50 ' + columns}>
            <time id={dateId} dateTime={row.date} className="expense-row-date text-zinc-600">{formatDate(row.date)}</time>
            <span className="expense-row-name font-semibold">{row.name}</span>
            {row.description ? (
              <span id={descriptionId} className="expense-row-description whitespace-pre-wrap text-zinc-600">{row.description}</span>
            ) : <span aria-hidden="true" className="hidden text-zinc-600 md:block">—</span>}
            <span className="contents md:flex md:items-center md:justify-end md:gap-2">
              <span aria-hidden="true" className="expense-row-edit inline-flex items-center gap-1.5 text-zinc-500">
                <Pencil size={14} className="shrink-0" />
                <span className="md:hidden">Edit</span>
              </span>
              <span className="expense-row-amount text-right font-semibold tabular-nums">{amount}</span>
            </span>
          </button>
        );
      })}
      {(page > 1 || data.hasMore) && <div className="flex items-center justify-between gap-2 border-t border-gray-200 px-3 py-1 text-sm md:p-4">
        <button type="button" className="disabled:opacity-40 max-md:min-h-11" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span aria-live="polite">Page {page}</span>
        <button type="button" className="disabled:opacity-40 max-md:min-h-11 max-md:min-w-11" disabled={!data.hasMore} onClick={() => setPage(page + 1)}>Next</button>
      </div>}
    </section>
  );
}

