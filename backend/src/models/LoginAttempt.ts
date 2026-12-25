import mongoose, { Schema } from 'mongoose';

// Kept in the database because serverless instances do not share memory.
const loginAttemptSchema = new Schema({
  _id: { type: String },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, expires: 0 },
});

export default mongoose.model('LoginAttempt', loginAttemptSchema);
