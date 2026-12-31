import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
  version: Number, price: Number, discount: Number, duration: Number, unit: String,
  plan: { type: String, required: true },
  status: { type: String, enum: ['Active', 'Expired', 'Upcoming'], default: 'Active' },
  amount: { type: Number },
  registrationFee: { type: Number, default: 0 },
  source: { type: String, enum: ['staff', 'self_registration', 'fitboat'], default: 'staff' },
  extra_days: { type: Number, default: 0 },
  start_date: { type: Date },
  end_date: { type: Date },
  days_left: { type: Number, default: 0 },
  gym_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },

  reminderSent: { type: Boolean, default: false },
  messageSent: { type: Boolean, default: false }
}, { timestamps: true });

subscriptionSchema.index({ gym_id: 1, user: 1, start_date: 1 }, { unique: true });
subscriptionSchema.index({ gym_id: 1, planId: 1, end_date: 1 });
subscriptionSchema.index({ gym_id: 1, end_date: 1 });
const Subscription = mongoose.model('Subscription', subscriptionSchema);
export default Subscription;
