import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTransactions } from '@/api/finance';
import { formatCurrency } from '@/utils/financeFormat';
import { formatDate } from '@/utils/dates';
import { paymentMethodLabels } from '@/config/subscriptions.config';
import TransactionCard from './TransactionCard';

const pageButton = 'staff-secondary min-h-10 px-3 text-[13px] disabled:opacity-50';
const listSurface = 'staff-highlight analytics-transaction-list overflow-hidden rounded-xl border border-(--transaction-divider) font-medium';

export default function TransactionsTable({ filter }) {
  const [page, setPage] = useState(1);
  const heading = useRef(null);
  const { data: result, isPending, isError, refetch } = useTransactions(filter, page);
  const data = isError ? null : result;
  const rows = data?.tableData ?? [];

  function changePage(next) {
    setPage(next);
    heading.current.focus({ preventScroll: true });
    heading.current.scrollIntoView({ block: 'start' });
  }

  return (
    <section id="transactions" className="analytics-transactions scroll-mt-4" aria-labelledby="transaction-heading">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 ref={heading} tabIndex={-1} id="transaction-heading" className="scroll-mt-4 text-lg font-bold sm:text-xl">Transactions</h2>
          {data && <p className="mt-0.5 text-xs text-(--muted)">{formatDate(data.startDate)} – {formatDate(data.endDate)}</p>}
        </div>
        <Link to="/admin/invoices" className="staff-primary inline-flex min-h-[38px] items-center px-2.5 py-2 text-xs sm:px-3 sm:text-[13px] sm:leading-5">View invoices</Link>
      </div>
      {isPending && <p role="status" className="text-sm">Loading transactions…</p>}
      {isError && <p role="alert" className="text-sm text-red-700">
        Could not load transactions. <button className="underline" onClick={() => refetch()}>Retry</button>
      </p>}
      {data && !rows.length && <p data-tone="sky" className={listSurface + ' p-5 text-center text-sm'}>
        {page === 1 ? 'No transactions in this period.' : 'No more transactions.'}
      </p>}
      {rows.length > 0 && <div data-tone="sky" className={listSurface}>
        <div className="divide-y divide-(--transaction-divider) lg:hidden">
          {rows.map(record => <TransactionCard key={record.id} record={record}/>)}
        </div>
        <table className="hidden w-full table-fixed text-left text-[13px] lg:table [&_th]:px-3 [&_th]:py-3 [&_th]:font-semibold [&_td]:wrap-anywhere [&_td]:p-3">
          <thead className="bg-(--transaction-detail) text-xs text-(--muted)">
            <tr>
              <th className="w-[20%]">Member</th>
              <th className="w-[15%]">Date</th>
              <th className="w-[17%]">Plan</th>
              <th className="w-[14%]">Method</th>
              <th>Description</th>
              <th className="w-[16%] text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--transaction-divider)">
            {rows.map(row => (
              <tr key={row.id} className="align-top even:bg-(--transaction-alternate) hover:bg-(--transaction-hover)">
                <td className="font-semibold">{row.memberName}<span className="block text-xs font-medium text-(--muted)">ID {row.memberRollNo}</span></td>
                <td>{formatDate(row.date)}</td>
                <td>{row.plan || '—'}</td>
                <td>{paymentMethodLabels[row.method] || '—'}</td>
                <td className="text-(--muted)">{row.description || '—'}</td>
                <td className="text-right font-semibold tabular-nums text-(--transaction-amount)">{formatCurrency(row.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}
      {(page > 1 || data?.hasMore) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          <button className={pageButton} disabled={page === 1} onClick={() => changePage(page - 1)}>Previous</button>
          <span aria-live="polite">Page {page}</span>
          <button className={pageButton} disabled={!data?.hasMore} onClick={() => changePage(page + 1)}>Next</button>
        </div>
      )}
    </section>
  );
}

