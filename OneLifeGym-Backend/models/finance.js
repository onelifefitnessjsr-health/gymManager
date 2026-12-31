import mongoose from 'mongoose';
import { paymentMethods } from '../services/membershipPayment.js';

const financeSchema = new mongoose.Schema({
  admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['income'], required: true, default: 'income' },
  amount: { type: Number, required: true },
  // Imported FitBoat payments include Paytm. Staff input still uses paymentMethods.
  method: { type: String, enum: [...paymentMethods, 'paytm'] },
  description: { type: String },
  subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription', unique: true, sparse: true },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan' },
  version: Number,
  plan: { type: String },
  date: { type: Date, default: Date.now },
  category: { type: String },
}, { timestamps: true });

financeSchema.index({ admin: 1, user: 1 });
financeSchema.index({ admin: 1, type: 1, date: -1, _id: -1 });
const Finance = mongoose.model('Finance', financeSchema);
export default Finance;
