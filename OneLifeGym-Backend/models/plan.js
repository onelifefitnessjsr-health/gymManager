import mongoose from 'mongoose';

const terms = {
  name: { type: String, required: true, trim: true, maxlength: 80 },
  duration: { type: Number, required: true },
  unit: { type: String, enum: ['days', 'months', 'years'], required: true },
  price: { type: Number, required: true },
  description: { type: String, maxlength: 500 },
  public: { type: Boolean, default: false },
  status: { type: String, enum: ['active', 'paused', 'archived'], default: 'active' },
  version: { type: Number, default: 1 }
};
const schema = new mongoose.Schema({
  ...terms,
  gym_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true },
  nameKey: { type: String, required: true },
  history: { type: [new mongoose.Schema({ ...terms, changedAt: Date }, { _id: false })], select: false }
}, { timestamps: true });
schema.index({ gym_id: 1, nameKey: 1 }, { unique: true });
export default mongoose.model('Plan', schema);
