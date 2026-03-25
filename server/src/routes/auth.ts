import { Request, Response, Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { users } from '../models/database.js';
import { formatDate, sanitizeUser } from '../utils.js';
import { findUserByEmailOrUsername, createUser, updateLastLogin, userExists } from '../models/db.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// 处理用户注册请求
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

    // 验证必填字段
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const resolvedUsername = username?.trim() || email.split('@')[0];

    if (!resolvedUsername) {
      return res.status(400).json({ error: 'Invalid username' });
    }

    // 检查用户是否已存在（使用数据库）
    try {
      const exists = await userExists(email, resolvedUsername);
      if (exists) {
        return res.status(409).json({ error: 'User already exists' });
      }
    } catch (dbError) {
      console.warn('Database check failed, using in-memory fallback:', dbError);
      const existingUser = users.find((user) => user.email === email || user.username === resolvedUsername);
      if (existingUser) {
        return res.status(409).json({ error: 'User already exists' });
      }
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const userId = `U${uuidv4().replace(/-/g, '').substring(0, 12)}`;
    
    const newUser = {
      id: userId,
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

    // 尝试保存到数据库
    try {
      await createUser({
        id: userId,
        username: resolvedUsername,
        email,
        phone: phone || '',
        password: hashedPassword,
      });
      console.log('User created in database:', userId);
    } catch (dbError) {
      console.warn('Database insert failed, using in-memory fallback:', dbError);
      users.push(newUser);
    }

    const token = jwt.sign(
      { userId: newUser.id, username: newUser.username, email: newUser.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: sanitizeUser(newUser),
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// 处理用户登录请求
router.post('/login', async (req: Request, res: Response) => {
  try {
    const {
      identifier, // 可以是邮箱或用户名
      username,
      password,
    } = req.body as Partial<{
      identifier: string;
      username: string;
      password: string;
    }>;

    const loginIdentifier = identifier || username;

    if (!loginIdentifier || !password) {
      return res.status(400).json({ error: 'Username/email and password are required' });
    }

    let user = null;

    // 首先尝试从数据库查询
    try {
      user = await findUserByEmailOrUsername(loginIdentifier);
    } catch (dbError) {
      console.warn('Database query failed, using in-memory fallback:', dbError);
    }

    // 如果数据库没找到或查询失败，尝试从内存 fallback
    if (!user) {
      user = users.find((entry) => entry.username === loginIdentifier || entry.email === loginIdentifier) || null;
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // 检查账户状态
    if (user.status === 'banned') {
      return res.status(403).json({ error: 'Account is banned' });
    }

    if (user.status === 'pending') {
      return res.status(403).json({ error: 'Account is pending activation' });
    }

    // 验证密码
    const isValidPassword = bcrypt.compareSync(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // 更新最后登录时间
    try {
      await updateLastLogin(user.id);
    } catch (dbError) {
      console.warn('Failed to update last login in database:', dbError);
      user.lastLogin = formatDate();
    }

    // 生成 JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        email: user.email,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// 处理用户注销请求
router.post('/logout', (req: Request, res: Response) => {
  try {
    // 在这里可以添加 token 黑名单逻辑
    res.json({ success: true, message: 'Logout successful' });
  } catch (error) {
    res.status(500).json({ error: 'Server error during logout' });
  }
});

// 验证 token 的有效性
router.post('/verify', (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({ success: true, user: decoded });
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
});

export const authRouter = router;
