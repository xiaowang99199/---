import { Request, Response, Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { users } from '../models/database.js';
import type { User } from '../models/types.js';
import { formatDate, sanitizeUser } from '../utils.js';

const router = Router();

router.post('/register', async (req: Request, res: Response) => {
  try {
    const {
      username,
      email,
      password,
      phone,
    } = req.body as Partial<{
      username: string;
      email: string;
      password: string;
      phone: string;
    }>;

    const normalizedUsername = username?.trim();
    const normalizedEmail = email?.trim().toLowerCase();
    const normalizedPhone = phone?.trim();

    if (!normalizedUsername || !normalizedEmail || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }

    const existingUser = users.find(
      (user) =>
        user.email.toLowerCase() === normalizedEmail ||
        user.username === normalizedUsername ||
        (normalizedPhone ? user.phone === normalizedPhone : false),
    );
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser: User = {
      id: `U${Date.now()}`,
      username: normalizedUsername,
      email: normalizedEmail,
      phone: normalizedPhone || '',
      password: hashedPassword,
      status: 'active' as const,
      kyc: 'none' as const,
      vipLevel: 1,
      balance: 0,
      createdAt: formatDate(),
      lastLogin: formatDate(),
    };

    users.push(newUser);

    const token = jwt.sign({ userId: newUser.id }, 'your-secret-key', { expiresIn: '24h' });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: sanitizeUser(newUser),
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const {
      identifier,
      password,
    } = req.body as Partial<{
      identifier: string;
      password: string;
    }>;

    const normalizedIdentifier = identifier?.trim();
    if (!normalizedIdentifier || !password) {
      return res.status(400).json({ error: 'Identifier and password are required' });
    }

    const lowerIdentifier = normalizedIdentifier.toLowerCase();
    const user = users.find(
      (user) =>
        user.email.toLowerCase() === lowerIdentifier ||
        user.username === normalizedIdentifier ||
        user.phone === normalizedIdentifier,
    );
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (user.status === 'banned') {
      return res.status(403).json({ error: 'Account is banned' });
    }

    const isValidPassword = bcrypt.compareSync(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    user.lastLogin = formatDate();

    const token = jwt.sign({ userId: user.id }, 'your-secret-key', { expiresIn: '24h' });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/logout', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Logout successful' });
});

export const authRouter = router;
