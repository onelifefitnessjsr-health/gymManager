import { useUser } from '@/app/context/useUser';
import StaffPageTitle from "@/components/sidebar/StaffPageTitle";
import { useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getExpenses, saveExpense } from '@/api/expenses';
import { summaryKey } from '@/api/finance';
import EarningsSummary from '@/components/finance/EarningsSummary';
import FinancialBreakdownChart from '@/components/finance/FinancialBreakdownChart';
import ExpenseDialog from './components/ExpenseDialog';
import ExpenseList from './components/ExpenseList';
import ExpenseMonthPicker from './components/ExpenseMonthPicker';
import { exportExpenses } from './utils/exportExpenses';
import './Expenses.css';

export default function Expenses() {
  const { scope } = useUser();
  const today = scope.day;
  const current = today.slice(0, 7);
  const [month, setMonth] = useState(current);
  const [entry, setEntry] = useState(null);
  const [page, setPage] = useState(1);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ['expenses', scope, month, page],
    queryFn: () => getExpenses(month, page)
  });
  const download = useMutation({
    mutationFn: exportExpenses,
    onError: () => toast.error('Excel export failed. Please retry.')
  });
  const refresh = () => Promise.all([
    client.invalidateQueries({ queryKey: ['expenses'] }),
    client.invalidateQueries({ queryKey: summaryKey })
  ]);
  const save = useMutation({
    mutationFn: saveExpense,
    onSuccess: (_, values) => {
      setEntry(null);
      setMonth(values.date.slice(0, 7));
      setPage(1);
      refresh();
      toast.success(values.remove ? 'Expense deleted' : 'Expense saved');
    },
    onError: refresh
  });
  function edit(row) {
    save.reset();
    setEntry(row);
  }

  return (
    <div className="expenses-page min-h-screen">
      <div className="mx-auto max-w-6xl px-4 pb-6 sm:px-8 sm:pb-10">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <StaffPageTitle>Expenses</StaffPageTitle>
          <button className="staff-primary flex min-h-10 sm:min-h-9 items-center gap-1.5 px-2.5 py-2 text-xs sm:text-[13px] [--primary:#2563eb] [--primary-hover:#1d4ed8] [--primary-foreground:#ffffff]"
            onClick={() => edit({ requestId: crypto.randomUUID(), date: month === current ? today : month + '-01' })}><Plus size={14}/> Add expense</button>
        </header>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 text-sm font-medium">
          <ExpenseMonthPicker value={month} max={current} onChange={value => {
            setMonth(value);
            setPage(1);
          }}/>
          <button className="flex items-center gap-2 rounded-lg border border-(--edge) bg-(--panel) px-3 py-2 enabled:hover:bg-(--control) disabled:opacity-50"
            disabled={!query.data?.totalExpenses || download.isPending || query.isError}
            onClick={() => download.mutate(month)}><Download size={16}/>{download.isPending ? 'Exporting…' : 'Export Excel'}</button>
        </div>
        {query.isPending ? <p role="status">Loading expenses…</p> : query.isError ?
          <p role="alert">Could not load expenses. <button className="underline" onClick={() => query.refetch()}>Retry</button></p> :
          <>
            <EarningsSummary data={query.data} variant="plain"/>
            <FinancialBreakdownChart data={query.data} variant="plain"/>
            <ExpenseList data={query.data} edit={edit} page={page} setPage={setPage}/>
          </>}
        {entry && <ExpenseDialog entry={entry} today={today} save={save} close={() => setEntry(null)}/>}
      </div>
    </div>
  );
}
