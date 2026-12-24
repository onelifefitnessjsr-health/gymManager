import apiClient from './client';

const url = '/finance/expenses';

export async function getExpenses(month, page, signal) {
  const response = await apiClient.get(url, { params: { month, page }, signal });
  return response.data;
}

export function saveExpense({ _id, version, remove, ...fields }) {
  if (!_id) return apiClient.post(url, fields);
  if (remove) return apiClient.delete(url + '/' + _id, { data: { version } });
  return apiClient.put(url + '/' + _id, { ...fields, version });
}
