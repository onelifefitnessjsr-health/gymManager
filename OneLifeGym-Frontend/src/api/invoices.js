import apiClient from './client';

export const invoiceOptions = () => apiClient.get('/finance/invoices/options').then(r => r.data);
export const sendInvoice = id => apiClient.post('/finance/invoices/' + id + '/send', { consent: true }).then(r => r.data);

export async function listInvoices(page, search, signal) {
  const response = await apiClient.get('/finance/invoices', { params: { page, search }, signal });
  return response.data;
}

export async function loadInvoice(id) {
  const response = await apiClient.get('/finance/invoices/' + id + '/pdf', { responseType: 'blob' });
  if (response.data.type !== 'application/pdf') throw new Error('Invalid PDF');
  return URL.createObjectURL(response.data);
}
