import { useQuery } from '@tanstack/react-query';
import { useUser } from '@/app/context/useUser';
import { getRecentMembers } from '@/api/members';
import { getExpiredSubscriptions, getExpiringSoonSubscriptions } from '@/api/subscriptions';
import { getPendingCount } from '@/api/approvals';

export function useRecentMembers() {
  const { scope } = useUser();
  return useQuery({
    queryKey: ['dashboard', 'recent', scope],
    queryFn: getRecentMembers,
    enabled: scope?.role === 'manager',
  });
}

export function useExpiredSubscriptions() {
  const { scope } = useUser();
  return useQuery({
    queryKey: ['dashboard', 'expiredSubscriptions', scope],
    queryFn: async () => (await getExpiredSubscriptions()).expiredSubscriptions,
  });
}

export function useExpiringSoonSubscriptions() {
  const { scope } = useUser();
  return useQuery({
    queryKey: ['dashboard', 'expiringSoon', scope],
    queryFn: async () => (await getExpiringSoonSubscriptions()).expiringSoon,
  });
}

export function usePendingApprovals() {
  const { scope } = useUser();
  return useQuery({
    queryKey: ['dashboard', 'pendingApprovals', scope],
    queryFn: getPendingCount,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}
