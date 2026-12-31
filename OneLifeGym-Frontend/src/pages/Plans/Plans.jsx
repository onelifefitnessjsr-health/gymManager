import StaffPageTitle from "@/components/sidebar/StaffPageTitle";
import { useState } from 'react';
import { Plus, Layers3 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { usePlans, savePlan } from '@/api/plans';
import PlanEditor from './components/PlanEditor';
import PlanCard from './components/PlanCard';

const matchesStatus = (status, tab) => tab === 'current' ? status !== 'archived' : status === tab;

export default function Plans() {
  const query = usePlans('all');
  const client = useQueryClient();
  const [editor, setEditor] = useState(null);
  const [tab, setTab] = useState('current');
  const [search, setSearch] = useState('');
  const plans = query.data || [];
  const filtered = plans.filter(p => matchesStatus(p.status, tab)
    && p.name.toLowerCase().includes(search.trim().toLowerCase()));
  const save = useMutation({
    mutationFn: ({ id, fields }) => savePlan(id, fields),
    onSuccess: async (_, { fields }) => {
      await client.invalidateQueries({ queryKey: ['plans'] });
      setEditor(null);
      setSearch('');
      setTab(current => matchesStatus(fields.status, current) ? current : fields.status);
      toast.success('Plan saved');
    },
    onError: error => {
      client.invalidateQueries({ queryKey: ['plans'] });
      if (!editor) toast.error(error.response?.data?.message || 'Could not save plan.');
    }
  });
  const open = value => { save.reset(); setEditor(value); };
  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-4 pb-6 sm:px-8 sm:pb-10">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div><StaffPageTitle compact>Membership plans</StaffPageTitle>
            <p className="mt-1 text-sm text-zinc-600">Changes apply to new assignments and renewals only.</p></div>
          <button disabled={save.isPending} onClick={() => open({})} className="inline-flex items-center gap-1.5 staff-primary staff-page-control [--primary:#2563eb] [--primary-hover:#1d4ed8] [--primary-foreground:#ffffff]"><Plus size={15}/> Create plan</button>
        </header>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="grid w-full grid-cols-4 gap-0.5 rounded-xl border border-(--edge) bg-(--panel) p-1 sm:flex sm:w-auto sm:gap-1">
            {['current','active','paused','archived'].map(key => <button key={key} aria-pressed={tab === key}
              className="rounded-lg px-1 py-2 text-xs font-semibold capitalize hover:bg-(--control) sm:px-3 aria-pressed:bg-(--primary) aria-pressed:text-(--primary-foreground) aria-pressed:hover:bg-(--primary-hover)"
              onClick={() => setTab(key)}>{key}</button>)}
          </div>
          <input type="search" placeholder="Search plans" aria-label="Search plans" value={search} onChange={e => setSearch(e.target.value)}
            className="staff-page-control w-full border border-zinc-200 sm:w-60"/>
        </div>
        {query.isLoading ? <p>Loading plans…</p> : query.isError ?
          <p role="alert">Could not load plans. <button onClick={() => query.refetch()} className="underline">Retry</button></p> :
          filtered.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map(plan => <PlanCard key={plan._id} plan={plan} busy={save.isPending} open={open}
              change={status => save.mutate({ id: plan._id, fields: { version: plan.version, status } })}/>)}
          </div> :
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-(--panel) px-5 py-16 text-center">
            <Layers3 className="mx-auto mb-4 text-zinc-400" size={34}/>
            <h2 className="font-bold text-lg">{plans.length ? 'No matching plans' : 'Create your first plan'}</h2>
            <p className="mt-2 text-sm text-zinc-600">{plans.length ? 'Try another filter or search.' : 'Choose a name, duration and price to start enrolling members.'}</p>
          </div>}
        {editor && <PlanEditor initial={editor} busy={save.isPending} error={save.error}
          onSave={fields => save.mutate({ id: editor._id, fields })} onClose={() => !save.isPending && setEditor(null)}/>}
      </div>
    </div>
  );
}
