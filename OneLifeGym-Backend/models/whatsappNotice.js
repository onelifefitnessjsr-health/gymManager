import mongoose from 'mongoose';

// The deterministic key prevents concurrent workers from sending the same
// notice twice. Keep contact details and message bodies out of the log.
const schema = new mongoose.Schema({
  _id: String,
  gym: { type: mongoose.Schema.Types.ObjectId, required: true },
  subscription: mongoose.Schema.Types.ObjectId,
  event: String,
  status: { type: String, default: 'Sending' },
  requestId: String,
}, { timestamps: true });
schema.index({ gym: 1, createdAt: -1 });
export default mongoose.model('WhatsAppNotice', schema);
