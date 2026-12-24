import { useQuery } from '@tanstack/react-query';
import { useUser } from '@/app/context/useUser';
import apiClient from './client';

export const summaryKey = ['dashboard', 'monthlyFinance'];
export const transactionKey = ['finance', 'transactions'];

async function getSummary(filter) {
  if (filter.period === 'current_month') {
    return (await apiClient.get('/finance/dashboard')).data;
  }

  const response = await apiClient.get('/finance/data', { params: { ...filter, view: 'summary' } });
  return response.data.data;
}

// Dashboard and Analytics share the same monthly result. Only the dashboard polls.
export function useFinanceSummary(filter, refetchInterval = false) {
  const { user, scope } = useUser();
  return useQuery({
    queryKey: [...summaryKey, scope, filter],
    queryFn: () => getSummary(filter),
    enabled: user?.role === 'admin' && Boolean(user.gym_id),
    staleTime: 60_000,
    refetchInterval
  });
}

export function useTransactions(filter, page) {
  const { user, scope } = useUser();
  return useQuery({
    queryKey: [...transactionKey, scope, filter, page],
    queryFn: async () => {
      const response = await apiClient.get('/finance/data', {
        params: { ...filter, view: 'transactions', page }
      });
      return response.data.data;
    },
    enabled: user?.role === 'admin' && Boolean(user.gym_id),
    staleTime: 60_000
  });
}
