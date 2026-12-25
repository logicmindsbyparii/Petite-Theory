import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin';
import requireAuth, { AuthRequest } from '../middleware/authMiddleware';
import loginLimiter, { clearAttempts } from '../middleware/loginLimiter';
import { MIN_PASSWORD_LENGTH, createFirstAdmin } from '../config/firstAdmin';

const router = express.Router();

function signToken(adminId: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign({ adminId }, secret, { expiresIn: '7d' });
}

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';

// POST /api/auth/login
router.post('/login', loginLimiter, async (req: Request, res: Response) => {
  const { username, password } = req.body ?? {};

  if (!isText(username) || !isText(password)) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  await createFirstAdmin();

  const admin = await Admin.findOne({ username: username.trim() });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    return res.status(401).json({ message: 'Invalid username or password' });
  }

  const token = signToken(String(admin._id));
  await clearAttempts(req);
  res.json({ token, username: admin.username });
});

// GET /api/auth/me - lets the admin app verify a stored token on load
router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  const admin = await Admin.findById(req.adminId).select('username');
  if (!admin) {
    return res.status(401).json({ message: 'Not authorized' });
  }
  res.json({ username: admin.username });
});

// PUT /api/auth/credentials - update admin username and password
router.put('/credentials', requireAuth, async (req: AuthRequest, res: Response) => {
  const { username, currentPassword, password } = req.body ?? {};

  if (!isText(username) || !isText(currentPassword) || !isText(password)) {
    return res.status(400).json({ message: 'Username, current password and new password are required' });
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({ message: `New password must be at least ${MIN_PASSWORD_LENGTH} characters` });
  }

  const admin = await Admin.findById(req.adminId);
  if (!admin) {
    return res.status(404).json({ message: 'Admin not found' });
  }
  if (!(await bcrypt.compare(currentPassword, admin.passwordHash))) {
    return res.status(400).json({ message: 'Current password is wrong' });
  }

  admin.username = username.trim();
  admin.passwordHash = await bcrypt.hash(password, 10);
  await admin.save();

  res.json({ message: 'Credentials updated successfully' });
});

export default router;
