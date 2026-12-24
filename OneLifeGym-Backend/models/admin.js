import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema({
  sessionIds: { type: [String], select: false, default: undefined },
  lastMemberNumber: { type: Number, select: false },
  name: {
    type: String,
    required: true,
    trim: true
  },
  gym_name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin'],
    default: 'admin',
    required: true
  }
}, { timestamps: true });

const Admin = mongoose.model('Admin', adminSchema);
export default Admin;
