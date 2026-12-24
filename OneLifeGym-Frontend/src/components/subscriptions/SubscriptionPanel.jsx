// A member's subscriptions: filter, list, add, edit and delete.
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { refreshMemberData } from '@/api/memberCache';
import { useUser } from '@/app/context/useUser';
import { toast } from 'react-hot-toast';
import { getMemberSubscriptions, deleteSubscription } from '@/api/subscriptions';
import { SUBSCRIPTION_FILTERS } from '@/config/subscriptions.config';
import { confirmDeleteSubscription } from './confirmDelete';
import AddSubscriptionForm from './AddSubscriptionForm';
import SubscriptionList from './SubscriptionList';
import SubscriptionDetails from './SubscriptionDetails';

export default function SubscriptionPanel({ active, member }) {
  const memberId = member._id;
  const client = useQueryClient();
  const { scope } = useUser();
  const [filter, setFilter] = useState('all');
  const [editor, setEditor] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const { data, isLoading: loading, isError, refetch } = useQuery({
    queryKey: ['subscriptions', memberId, scope, filter],
    queryFn: () => getMemberSubscriptions(memberId, filter),
    enabled: active && Boolean(memberId),
    staleTime: 30_000, gcTime: 90_000,
  });
  const subscriptions = data?.subscriptions ?? [];
  const selected = active && subscriptions.find(subscription => subscription._id === selectedId);

  // Reload the list and tell the parent something changed
  const refresh = () => {
    setEditor(null);
    refreshMemberData(client, { memberId });
    setFilter("all");
  };

  const handleDelete = async (sub) => {
    if (!(await confirmDeleteSubscription(sub.plan))) return;
    try {
      await deleteSubscription(sub._id);
      toast.success('Subscription deleted');
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (editor) {
    return (
      <AddSubscriptionForm
        memberId={memberId}
        original={editor.subscription}
        schedule={editor.schedule}
        onSuccess={refresh}
        onCancel={() => setEditor(null)}
      />
    );
  }

  return (
    <>
      {/* Filter bar + Add / Renew button */}
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between gap-3 shrink-0 flex-wrap">
        <div className="flex w-full flex-wrap gap-1 sm:w-auto">
          {SUBSCRIPTION_FILTERS.map((f) => (
            <button
              key={f.value}
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={`grow cursor-pointer rounded-lg px-1.5 py-2 text-[11px] font-semibold transition sm:grow-0 sm:px-3 sm:text-xs ${
                filter === f.value ? 'bg-(--primary) text-(--primary-foreground)' : 'bg-(--panel) border border-gray-200 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button
          disabled={!data || isError} onClick={() => setEditor({
            schedule: { renewalStart: data.renewalStart, upcomingStart: data.upcomingStart, latestEnd: data.latestEnd },
          })}
          className="px-3 py-1.5 staff-primary text-xs whitespace-nowrap"
        >
          + Add / Renew
        </button>
      </div>

      {/* List */}
      <div className="px-4 py-3 space-y-2">
        {loading ? (
          <p className="text-center py-10 text-sm text-gray-400">Loading…</p>
        ) : isError ? (
          <p role="alert">Could not load subscriptions. <button onClick={() => refetch()} className="underline">Retry</button></p>
        ) : subscriptions.length === 0 ? (
          <p className="text-center py-10 text-sm text-gray-600">No subscriptions found.</p>
        ) : (
          <SubscriptionList subscriptions={subscriptions} onSelect={setSelectedId}
            onEdit={subscription => setEditor({ subscription })} onDelete={handleDelete} />
        )}
      </div>
      {selected && <SubscriptionDetails subscription={selected} member={member} onClose={() => setSelectedId(null)} />}
    </>
  );
}
