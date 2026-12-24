import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  admin: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Admin' },
  requestId: { type: String, required: true },
  date: { type: Date, required: true },
  name: { type: String, required: true, maxlength: 100 },
  description: { type: String, maxlength: 500 },
  paise: { type: Number, required: true, min: 1 },
  version: { type: Number, default: 1 },
  voidedAt: { type: Date, default: null }
}, { timestamps: true });

expenseSchema.index({ admin: 1, requestId: 1 }, { unique: true });
expenseSchema.index({ admin: 1, voidedAt: 1, date: -1, _id: -1 });
export default mongoose.model('Expense', expenseSchema);
