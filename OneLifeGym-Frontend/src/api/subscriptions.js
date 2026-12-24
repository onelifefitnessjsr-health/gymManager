import apiClient from "./client";

// All functions return the response body (axios `response.data`).

export const getMemberSubscriptions = (memberId, filter) =>
  apiClient.get(`/member/${memberId}/subscriptions?filter=${filter}`).then((r) => r.data);


export const addSubscription = (memberId, payload) =>
  apiClient.post(`/member/${memberId}/subscription`, payload).then((r) => r.data);

export const updateSubscription = (subscriptionId, payload) =>
  apiClient.put(`/member/subscription/${subscriptionId}`, payload).then((r) => r.data);

export const deleteSubscription = (subscriptionId) =>
  apiClient.delete(`/member/subscription/${subscriptionId}`).then((r) => r.data);

async function getExpiry(expired) {
  const field = expired ? 'expiredSubscriptions' : 'expiringSoon';
  const rows = [];
  let page;
  do {
    const options = { params: { offset: rows.length } };
    const result = expired ? await apiClient.get('/member/expired', options) :
      await apiClient.post('/member/expiring-soon', {}, options);
    page = result.data[field];
    rows.push(...page);
  } while (page.length === 100);
  return { [field]: rows };
}
export const getExpiredSubscriptions = () => getExpiry(true);
export const getExpiringSoonSubscriptions = () => getExpiry(false);
