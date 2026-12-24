import { useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useUser } from '@/app/context/useUser';
import { getPendingApprovals, rejectUser, watchPendingDecisions } from '@/api/approvals';
import { refreshMemberData } from '@/api/memberCache';

export function useApprovalRequests() {
  const client = useQueryClient();
  const { scope } = useUser();
  const previousIds = useRef([]);
  const key = ['pending-requests', scope];
  const query = useQuery({
    queryKey: key, queryFn: getPendingApprovals, gcTime: 0, staleTime: 0,
    refetchInterval: 30_000, refetchOnWindowFocus: 'always', retry: false,
  });

  useEffect(() => {
    if (query.data && !query.isError) {
      // Another staff member may have approved a request while this queue was open.
      const ids = new Set(query.data.map(row => row._id));
      if (previousIds.current.some(id => !ids.has(id))) refreshMemberData(client);
      previousIds.current = [...ids];
      client.setQueryData(['dashboard', 'pendingApprovals', scope], query.data.length);
    }
  }, [client, query.data, query.dataUpdatedAt, query.isError, scope]);

  // Fetch the personal records only while this page is visible. Keep only the badge on exit.
  useEffect(() => {
    const filter = { queryKey: ['pending-requests', scope] };
    let timer;
    let stop;
    function scheduleRefresh() {
      clearTimeout(timer);
      timer = setTimeout(() => client.invalidateQueries(filter), 200);
    }
    function hideOffline() { client.resetQueries(filter); }
    const start = setTimeout(() => { stop = watchPendingDecisions(scheduleRefresh); }, 0);
    window.addEventListener('offline', hideOffline);
    return () => {
      clearTimeout(start);
      clearTimeout(timer);
      stop?.();
      window.removeEventListener('offline', hideOffline);
    };
  }, [client, scope]);

  async function refresh(id, approved = false) {
    if (approved) refreshMemberData(client);
    if (id) {
      await client.cancelQueries({ queryKey: key });
      previousIds.current = previousIds.current.filter(previous => previous !== id);
      client.setQueryData(key, rows => rows?.filter(row => row._id !== id));
      client.invalidateQueries({ queryKey: ['dashboard', 'pendingApprovals'], refetchType: 'none' });
    } else {
      await client.invalidateQueries({ queryKey: key });
    }
  }

  async function handleReject(e, id) {
    e.stopPropagation();
    if (!window.confirm('Reject and remove this pending request?')) return;
    try {
      await rejectUser(id);
      await refresh(id);
      toast.success('Request rejected.');
    } catch {
      toast.error('Unable to reject this request.');
      await refresh();
    }
  }
  const unavailable = query.isError || query.fetchStatus === 'paused';
  return { requests: unavailable ? [] : query.data || [], loading: query.isLoading, loadError: unavailable,
    fetchRequests: () => query.refetch(), refresh, handleReject };
}
