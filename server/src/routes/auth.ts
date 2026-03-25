import { Request, Response, Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { users } from '../models/database.js';
import { formatDate, sanitizeUser } from '../utils.js';

const router = Router();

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

    }

      const existingUser = users.find((user) => user.email === email || user.username === resolvedUsername);
      if (existingUser) {
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = {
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


    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: sanitizeUser(newUser),
    });
  } catch (error) {
  }
});

  try {
    const {
      username,
      password,
    } = req.body as Partial<{
      identifier: string;
      username: string;
      password: string;
    }>;
    const loginIdentifier = identifier || username;

    if (!loginIdentifier || !password) {
    }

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


    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
  }
});

    res.json({ success: true, message: 'Logout successful' });
});

export const authRouter = router;
