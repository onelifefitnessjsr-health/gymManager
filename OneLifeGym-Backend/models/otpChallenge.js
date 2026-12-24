import mongoose from "mongoose";

const schema = new mongoose.Schema({
    _id: String,
    generation: String,
    retryAfter: Date,
    expiresAt: { type: Date, required: true },
    attempts: Number,
    codeHash: String,
    tokenHash: String,
    signup: {
        type: new mongoose.Schema({ name: String, gym_name: String, password: String }, { _id: false }),
        default: undefined,
    },
}, { versionKey: false });

// Cleanup is asynchronous. Every verification also enforces the deadline.
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export default mongoose.model("OtpChallenge", schema, "otp_challenges");
