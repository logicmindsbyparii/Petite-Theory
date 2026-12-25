import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let connecting: Promise<typeof mongoose> | null = null;

function openConnection() {
  const uri = process.env.MONGO_URI;
  if (!uri && process.env.NODE_ENV === 'production') {
    throw new Error('MONGO_URI is not configured');
  }

  // MONGO_USER / MONGO_PASSWORD are optional. Passing them separately means a
  // password with special characters needs no URL-encoding.
  return mongoose.connect(uri || 'mongodb://127.0.0.1:27017/petitetheory', {
    serverSelectionTimeoutMS: 8000,
    ...(process.env.MONGO_USER && {
      user: process.env.MONGO_USER,
      pass: process.env.MONGO_PASSWORD,
    }),
  });
}

/** Opens the database once and reuses it; a failed attempt is retried on the next call. */
export default async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!connecting) {
    connecting = Promise.resolve()
      .then(openConnection)
      .finally(() => {
        connecting = null;
      });
  }
  await connecting;
}
