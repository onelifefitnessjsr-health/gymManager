import mongoose from 'mongoose';

const managerSchema = new mongoose.Schema({
  sessionIds: { type: [String], select: false, default: undefined },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  gym_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
    required: true
  },
  role: {
    type: String,
    enum: ['manager'], required: true, default: 'manager'
  }
}, { timestamps: true, strict: false });

const Manager = mongoose.model('Manager', managerSchema);
export default Manager;
