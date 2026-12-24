import { API_BASE_URL } from '@/config/api.config';
import apiClient from './client';

export function watchPendingDecisions(onChange) {
  if (!API_BASE_URL || typeof EventSource === 'undefined') return () => {};
  const stream = new EventSource(apiClient.getUri({ url: '/admin/pending-events' }), { withCredentials: true });
  let connected = false;
  stream.onopen = () => {
    if (connected) onChange();
    connected = true;
  };
  stream.onmessage = onChange;
  return () => stream.close();
}

export const getPendingCount = () => apiClient.get('/admin/pending-user-approvals?count=true').then(r => r.data.count);
export async function getPendingApprovals({ signal }) {
  // Let an immediately cancelled mount stop before reaching the network.
  await Promise.resolve();
  const requests = [];
  let after;
  do {
    const { data } = await apiClient.get('/admin/pending-user-approvals', { signal, params: { after } });
    requests.push(...data.data);
    after = data.after;
  } while (after);
  return requests;
}
export const approveUser = (id, fields) => apiClient.post('/admin/approve-user/' + id, fields);
export const rejectUser = id => apiClient.post('/admin/reject-user/' + id, {});
