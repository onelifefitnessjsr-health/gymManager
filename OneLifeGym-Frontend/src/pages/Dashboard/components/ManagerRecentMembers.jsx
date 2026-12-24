import { useState } from 'react';
import { useRecentMembers } from '../hooks/useDashboardData';
import MemberAvatar from '@/components/members/MemberAvatar';
import ExpiryDetails from './ExpiryDetails';
import RecentMembersSkeleton from './RecentMembersSkeleton';

function statusLabel(sub) {
  if (!sub) return 'No subscription';
  if (sub.status !== 'Active') return sub.status;
  return sub.days_left === 1 ? 'Ends today' : sub.days_left + ' days left';
}

export default function ManagerRecentMembers() {
  const [selected, setSelected] = useState(null);
  const { data = [], isLoading, isError, refetch } = useRecentMembers();
  const grid = 'grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-3 sm:grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,1fr)_8rem]';

  return (
    <section aria-labelledby="recent-heading" className="dashboard-manager-list mb-6 rounded-2xl border p-4 sm:p-6">
      <h2 id="recent-heading" className="mb-3 text-base sm:text-xl font-semibold tracking-tight text-(--foreground)">Recently added</h2>
      {isLoading ? <RecentMembersSkeleton /> : isError ? (
        <p role="alert" className="text-sm text-red-700">
          Could not load recent members. <button className="underline" onClick={() => refetch()}>Retry</button>
        </p>
      ) : !data.length ? <p className="text-sm text-(--muted)">No members added yet.</p> : (
        <>
          <div className={grid + ' hidden border-b border-(--edge) py-3 text-xs font-medium text-(--muted) sm:grid'}>
            <span className="col-span-2">Member</span><span>Subscription plan</span><span className="text-right">Status</span>
          </div>
          {data.map((member, index) => {
            const sub = member.subscriptions[0];
            return (
              <button key={index} type="button" onClick={() => setSelected(member)}
                className={grid + ' grid w-full border-b border-(--edge) py-3 text-left text-sm last:border-0 hover:bg-(--control) focus-visible:outline-2'}>
                <span className="dashboard-recent row-span-2 sm:row-span-1"><MemberAvatar name={member.name} image={member.image}/></span>
                <span className="truncate font-semibold text-(--foreground)">{member.name}</span>
                <span className="truncate text-(--muted) max-sm:col-start-2 max-sm:row-start-2">{sub?.plan || '—'}</span>
                <span className="text-right text-xs font-medium text-slate-700 max-sm:col-start-3 max-sm:row-span-2 max-sm:row-start-1 max-sm:max-w-20">{statusLabel(sub)}</span>
              </button>
            );
          })}
        </>
      )}
      <ExpiryDetails member={selected} onClose={() => setSelected(null)}/>
    </section>
  );
}
