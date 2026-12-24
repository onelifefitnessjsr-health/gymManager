import express from 'express';
import * as financeController from '../controllers/financeController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

import { listExpenses, addExpense, changeExpense } from '../controllers/expenseController.js';
import { listInvoices, getInvoice, invoiceMedia, invoiceOptions, resendInvoice } from '../controllers/invoiceController.js';

const router = express.Router();
router.get('/invoices', authenticate, requireAdmin, listInvoices);
router.get('/invoices/:id/pdf', authenticate, requireAdmin, getInvoice);
router.get('/invoices/options', authenticate, requireAdmin, invoiceOptions);
router.post('/invoices/:id/send', authenticate, requireAdmin, resendInvoice);
router.get('/invoice-media/:token.pdf', invoiceMedia);

// Get finance data with period filter (Admin only)
router.get('/dashboard', authenticate, requireAdmin, financeController.getDashboardFinance);
router.get('/data', authenticate, requireAdmin, financeController.getFinanceData);

// Get finance summary for all periods (Admin only)
router.get('/summary', authenticate, requireAdmin, financeController.getFinanceSummary);

router.route('/expenses').all(authenticate, requireAdmin).get(listExpenses).post(addExpense);
router.route('/expenses/:id').all(authenticate, requireAdmin).put(changeExpense).delete(changeExpense);

export default router;
