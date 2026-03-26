import { Request, Response, Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { users } from '../models/database.js';
import { formatDate, sanitizeUser } from '../utils.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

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

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const resolvedUsername = username || email.split('@')[0];
    const existingUser = users.find((user) => user.email === email || user.username === resolvedUsername);
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = {
      id: crypto.randomUUID(),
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

    const token = jwt.sign({ userId: newUser.id }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: sanitizeUser(newUser),
    });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', (req: Request, res: Response) => {
  try {
    const {
      identifier,
      password,
    } = req.body as Partial<{
      identifier: string;
      username: string;
      password: string;
    }>;

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Missing credentials' });
    }

    const user = users.find((u) => u.email === identifier || u.username === identifier);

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

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/logout', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Logout successful' });
});

export const authRouter = router;
