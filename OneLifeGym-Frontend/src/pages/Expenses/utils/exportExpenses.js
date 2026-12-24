import { getExpenses } from '@/api/expenses';

export async function exportExpenses(month) {
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  const rows = [['Date', 'Name', 'Description', 'Amount'].map(value => ({ value, fontWeight: 'bold' }))];
  let page = 1;
  let batch;
  const ids = new Set();
  let totalPaise = 0;
  do {
    batch = await getExpenses(month, page++);
    for (const row of batch.rows) {
      ids.add(row._id);
      totalPaise += Math.round(row.amount * 100);
      rows.push([row.date, row.name, row.description, { value: row.amount, format: '#,##0.00' }]);
    }
  } while (batch.hasMore);
  // Avoid downloading duplicates or partial totals if the list changes between pages.
  if (ids.size !== rows.length - 1 || totalPaise !== Math.round(batch.totalExpenses * 100)) {
    throw new Error('Expenses changed during export.');
  }
  await writeExcelFile(rows, { columns: [16, 30, 56, 20].map(width => ({ width })) })
    .toFile('Expenses-' + month + '.xlsx');
}
