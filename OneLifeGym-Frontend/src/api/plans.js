import { useUser } from '@/app/context/useUser';
import apiClient from './client';
import { useQuery } from '@tanstack/react-query';

const lastPlanChange = plan => Date.parse(plan.updatedAt) || Date.parse(plan.createdAt) || parseInt(plan._id.slice(0, 8), 16) * 1000;

async function fetchPlans(scope) {
  const result = [];
  let after;
  do {
    const { data } = await apiClient.get(scope === 'public' ? '/plans/public' : '/plans', {
      ...(scope === 'public' && { timeout: 10000, withCredentials: false }),
      params: { after, active: scope === 'active' }
    });
    result.push(...data.plans);
    after = data.after;
  } while (after);
  if (scope === 'all') {
    return result.sort((a, b) => lastPlanChange(b) - lastPlanChange(a) || b._id.localeCompare(a._id));
  }
  return result.sort((a, b) => a.name.localeCompare(b.name, 'en-IN', { numeric: true }));
}

export function usePlans(scope = 'active') {
  const { scope: account } = useUser();
  return useQuery({
    queryKey: ['plans', scope, scope === 'public' ? null : account],
    queryFn: () => fetchPlans(scope),
    refetchInterval: query => scope === 'public' && query.state.status === 'error' ? 30000 : false,
    enabled: scope === 'public' || (scope === 'all' ? account?.role === 'admin' : Boolean(account)),
  });
}

export const savePlan = (id, fields) => id ? apiClient.put('/plans/' + id, fields) : apiClient.post('/plans', fields);
