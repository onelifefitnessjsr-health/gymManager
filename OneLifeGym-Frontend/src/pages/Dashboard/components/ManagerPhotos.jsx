import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Camera, Search } from 'lucide-react';
import SheetModal from '@/components/ui/SheetModal';
import { photoProgress, searchPhotos } from '@/api/managerPhotos';
import { formatDate } from '@/utils/dates';
import PhotoUpload from './PhotoUpload';

export default function ManagerPhotos({ scope }) {
  const [open, setOpen] = useState(false);
  const progress = useQuery({
    queryKey: ['managerPhotos', scope, 'progress'],
    queryFn: ({ signal }) => photoProgress(signal)
  });
  const { total, completed } = progress.data ?? {};
  const percent = total ? Math.round(completed / total * 100) : 0;
  return (
    <section className="dashboard-panel mb-4 flex flex-wrap items-center gap-4 rounded-xl border p-4 sm:p-5">
      <div className="min-w-0 flex-1 basis-60">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-bold text-base sm:text-lg">Member photos</h2>
          {total > 0 && <span className="text-sm font-semibold tabular-nums">{percent}%</span>}
        </div>
        {progress.isError ? <button className="min-h-10 text-sm underline" onClick={() => progress.refetch()}>Retry photo count</button>
          : progress.isPending ? <p role="status" className="text-sm">Counting photos…</p> : <>
            <div className="my-2 h-1.5 overflow-hidden rounded-full bg-(--control)">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: percent + '%' }} />
            </div>
            <p className="text-xs text-(--muted) sm:text-sm">{completed} of {total} active members have a photo</p>
          </>}
      </div>
      <button type="button" className="staff-primary flex min-h-11 w-full items-center justify-center gap-2 px-4 text-sm sm:w-auto"
        onClick={() => setOpen(true)}><Camera size={18} aria-hidden="true" />Add member photo</button>
      {open && <PhotoSearch scope={scope} close={() => setOpen(false)} />}
    </section>
  );
}

function PhotoSearch({ scope, close }) {
  const [input, setInput] = useState('');
  const [name, setName] = useState('');
  const [selected, setSelected] = useState(null);
  const valid = /^[\p{L}\p{M} .’'-]+$/u.test(input) && (input.match(/\p{L}/gu) || []).length >= 3;
  const results = useQuery({
    queryKey: ['managerPhotos', scope, 'search', name],
    queryFn: ({ signal }) => searchPhotos(name, signal),
    enabled: !!name && !selected,
    gcTime: 0, retry: false, staleTime: 60000
  });
  if (selected) return <PhotoUpload member={selected} scope={scope} close={close}
    back={() => { setSelected(null); setName(''); }} />;
  return (
    <SheetModal title="Find a member" subtitle="Active members without a photo" onClose={close} lockScroll>
      <div className="overflow-y-auto p-4 sm:p-5">
        <form onSubmit={e => {
          e.preventDefault();
          if (valid) {
            if (name === input.trim()) results.refetch();
            else setName(input.trim());
          }
        }}>
          <label htmlFor="photo-name" className="text-sm font-semibold">Member name</label>
          <div className="mt-1 flex gap-2">
            <input id="photo-name" autoFocus autoComplete="off" maxLength={120} placeholder="At least 3 letters"
              value={input} onChange={e => { setInput(e.target.value); setName(''); }}
              className="h-11 min-w-0 flex-1 rounded-lg border border-(--edge) px-3 text-base" />
            <button disabled={!valid || results.isFetching} className="staff-primary flex min-h-11 items-center gap-2 px-3 text-sm disabled:opacity-50">
              <Search size={16} aria-hidden="true" />Search
            </button>
          </div>
        </form>
        {input && !valid && <p className="mt-2 text-xs text-(--muted)">Use at least three letters. Search by name only.</p>}
        {name && <div className="mt-4 text-sm" aria-live="polite">
          {results.isFetching ? <p>Searching…</p> : results.isError ?
            <p role="alert">{results.error.response?.data?.message || 'Search failed. Please try again.'}</p>
            : results.data?.rows.length ? <>
              <p className="mb-2 text-(--muted)">Confirm the mobile number and date of birth before selecting.</p>
              {results.data.rows.map(member => (
                <button key={member.selection} type="button" onClick={() => setSelected(member)}
                  className="flex w-full flex-col gap-1 rounded-lg border border-(--edge) p-3 text-left hover:bg-(--control) mb-2">
                  <span className="flex w-full items-start justify-between gap-2">
                    <strong className="wrap-anywhere">{member.name}</strong>
                    <span className="rounded-md bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-900">{member.status}</span>
                  </span>
                  <span className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] tabular-nums">
                    <span>Mobile · {member.mobile || 'Unavailable'}</span>
                    <span>DOB · {formatDate(member.dob, 'Unavailable')}</span>
                  </span>
                </button>
              ))}
              {results.data.more && <p>Showing five matches. Enter more of the name to narrow the results.</p>}
            </> : <p>No active members without photos match this name.</p>}
        </div>}
      </div>
    </SheetModal>
  );
}
