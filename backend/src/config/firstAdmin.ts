import bcrypt from 'bcryptjs';
import Admin from '../models/Admin';

export const MIN_PASSWORD_LENGTH = 8;

/**
 * Creates the admin from ADMIN_USERNAME / ADMIN_PASSWORD when the database has
 * none yet, so a new deployment needs no terminal. Does nothing afterwards.
 */
export async function createFirstAdmin() {
  if (await Admin.exists({})) return;

  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) return;
  if (password.length < MIN_PASSWORD_LENGTH) {
    console.error(`ADMIN_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters; admin not created.`);
    return;
  }

  // Upsert so that two simultaneous first logins cannot create two admins.
  await Admin.updateOne(
    { username },
    { $setOnInsert: { username, passwordHash: await bcrypt.hash(password, 10) } },
    { upsert: true }
  );
}
