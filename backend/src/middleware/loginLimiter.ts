import { Request, Response, NextFunction } from 'express';
import LoginAttempt from '../models/LoginAttempt';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;

const attemptKey = (req: Request) => `${req.ip}:${Math.floor(Date.now() / WINDOW_MS)}`;

async function countAttempt(key: string) {
  const attempt = await LoginAttempt.findOneAndUpdate(
    { _id: key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + WINDOW_MS) } },
    { upsert: true, returnDocument: 'after' }
  );
  return attempt.count;
}

/** Allows 10 failed logins per visitor in 15 minutes. */
export default async function loginLimiter(req: Request, res: Response, next: NextFunction) {
  const key = attemptKey(req);
  let count: number;
  try {
    count = await countAttempt(key);
  } catch (error: any) {
    // Two simultaneous first attempts can collide on insert; the retry only increments.
    if (error.code !== 11000) throw error;
    count = await countAttempt(key);
  }

  if (count > MAX_ATTEMPTS) {
    return res.status(429).json({ message: 'Too many login attempts. Please try again in 15 minutes.' });
  }
  next();
}

export async function clearAttempts(req: Request) {
  await LoginAttempt.deleteOne({ _id: attemptKey(req) });
}
