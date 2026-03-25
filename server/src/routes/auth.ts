import { Request, Response, Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { users } from '../models/database.js';
import { formatDate, sanitizeUser } from '../utils.js';

const router = Router();
const JWT_SECRET = 'your-secret-key-change-in-production';

router.post('/register', (req: Request, res: Response) => {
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
    const resolvedUsername = username?.trim() || email?.split('@')[0] || phone?.replace(/\D/g, '');

    if (!resolvedUsername || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const existingUser = users.find((user) => user.email === email || user.username === resolvedUsername);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = {
      id: `U${Date.now()}`,
      username: resolvedUsername,
      email,
      phone: phone || '',
      password: hashedPassword,
      status: 'active' as const,
      kyc: 'none' as const,
      balance: 0,
      createdAt: formatDate(),
      lastLogin: formatDate(),
    };

    users.push(newUser);

    const token = jwt.sign({ userId: newUser.id, username: newUser.username }, JWT_SECRET, { expiresIn: '7d' });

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

router.post('/login', (req: Request, res: Response) => {
  try {
    const {
      identifier,
      username,
      password,
    } = req.body as Partial<{
      identifier: string;
      username: string;
      password: string;
    }>;
    const loginIdentifier = identifier || username;

    if (!loginIdentifier || !password) {
      return res.status(400).json({ error: 'Missing username or password' });
    }

    const user = users.find((entry) => entry.username === loginIdentifier || entry.email === loginIdentifier);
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

    const token = jwt.sign({ userId: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });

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

router.post('/logout', (_req: Request, res: Response) => {
  res.json({ success: true, message: 'Logout successful' });
});

export const authRouter = router;
