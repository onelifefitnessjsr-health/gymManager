import { Pencil } from 'lucide-react';
import { formatCurrency } from '@/utils/financeFormat';
import { formatDate } from '@/utils/dates';

export default function ExpenseList({ data, edit, page, setPage }) {
  const columns = 'md:grid-cols-[7rem_1fr_1.5fr_10rem] md:gap-4';
  return (
    <section aria-label="Expense history" className="rounded-2xl border border-zinc-200 bg-(--panel)">
      <div className={'hidden rounded-t-2xl bg-zinc-100 px-5 py-3 text-sm font-medium text-zinc-600 md:grid ' + columns}>
        <span>Date</span><span>Name</span><span>Description</span><span className="text-right">Amount</span>
      </div>
      {!data.rows.length && <p className="p-8 text-center text-zinc-600">{page === 1 ? 'No expenses for this month.' : 'No more expenses.'}</p>}
      {data.rows.map(row => (
        <button key={row._id} aria-label={'Edit ' + row.name + ', ' + formatCurrency(row.amount)}
          onClick={() => edit(row)} className={'grid w-full items-start border-t border-zinc-100 px-5 py-4 text-left text-sm [overflow-wrap:anywhere] hover:bg-zinc-50 max-md:grid-cols-1 max-md:gap-1 ' + columns}>
          <span className="text-zinc-600">{formatDate(row.date)}</span>
          <span className="font-semibold">{row.name}</span>
          <span className="whitespace-pre-wrap text-zinc-600">{row.description || '—'}</span>
          <span className="flex items-center justify-between gap-2 font-semibold tabular-nums md:justify-end"><Pencil size={14} className="shrink-0 text-zinc-500"/>{formatCurrency(row.amount)}</span>
        </button>
      ))}
      {(page > 1 || data.hasMore) && <div className="flex justify-between border-t border-gray-200 p-4 text-sm">
        <button className="disabled:opacity-40" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span aria-live="polite">Page {page}</span>
        <button className="disabled:opacity-40" disabled={!data.hasMore} onClick={() => setPage(page + 1)}>Next</button>
      </div>}
    </section>
  );
}

