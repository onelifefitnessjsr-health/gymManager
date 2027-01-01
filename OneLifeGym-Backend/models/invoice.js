import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;
// The subscription ID is the invoice ID. Only delivery metadata changes after issue.
const schema = new mongoose.Schema({
  _id: ObjectId, admin: { type: ObjectId, required: true }, user: ObjectId,
  number: { type: String, required: true }, issued: Date, paid: Date,
  seller: { name: String, address: String, phone: String, website: String },
  member: String, serial: String, phone: String, plan: String, start: Date, end: Date,
  price: Number, discount: Number, fee: Number, total: Number, method: String,
  delivery: { type: String, default: 'Unsent' }, attemptedAt: Date,
  event: { type: String, enum: ['welcome', 'renewed'] }, requestId: String,
  errorCode: String, checkedAt: Date,
  mediaHash: String, mediaUntil: Date
});
schema.index({ admin: 1, user: 1 });
schema.index({ admin: 1, number: 1 }, { unique: true });
schema.index({ admin: 1, issued: -1, _id: -1 });
schema.index({ mediaHash: 1 }, { sparse: true });
export const InvoiceCounter = mongoose.model('InvoiceCounter', new mongoose.Schema({
  _id: String, sequence: Number
}));
export default mongoose.model('Invoice', schema);
