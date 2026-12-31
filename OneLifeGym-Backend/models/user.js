import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  sessionIds: { type: [String], select: false, default: undefined },
  password: { type: String, select: false },
  enrolledAt: Date,
  whatsappOptIn: { type: Boolean, default: false },
  requestedPlan: { type: mongoose.Schema.Types.Mixed },
  processing: { type: Boolean, select: false },
  serial_no: {
    type: String,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    trim: true,
  },
  dob: {
    type: Date
  },
  phone_number: {
    type: String,
    trim: true
  },
  aadhar_number: {
    type: String,
    trim: true
  },
  height: {
    type: Number,
    trim: true
  },
  weight: {
    type: Number,
    trim: true
  },
  gender: {
    type: String,
    trim: true
  },
  gym_time: { type: String, enum: ['morning', 'afternoon', 'evening', ''] },
  image: {
    type: String,
    default: '',
    trim: true
  },
  age: {
    type: Number,
    trim: true
  },
  address: {
    type: String,
    trim: true
  },
  blood_group: {
    type: String,
    trim: true
  },
  subscriptions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription',
    default: []
  }],
  gym_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  },
  is_approved: {
    type: Boolean,
    default: false
  },
  is_banned: {
    type: Boolean,
    default: false
  }
}, { timestamps: true, strict: false });

userSchema.index({ gym_id: 1, is_approved: 1, _id: -1 });
userSchema.index({ gym_id: 1, updatedAt: -1 });
// Family members may share a contact number. Identity stays tied to the member ID.
for (const field of ['serial_no', 'email']) {
  userSchema.index({ gym_id: 1, [field]: 1 }, {
    unique: true, partialFilterExpression: { [field]: { $type: 'string', $gt: '' } }
  });
}

const User = mongoose.model('User', userSchema);
export default User;
