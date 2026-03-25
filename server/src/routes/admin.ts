import { Request, Response, Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { admins, kycRequests, orders, transactions, users } from '../models/database.js';
import { getLatestActivityDate, parseTimestamp, sanitizeUser } from '../utils.js';

const router = Router();
const JWT_SECRET = 'your-secret-key-change-in-production';

router.post('/login', (req: Request, res: Response) => {
  try {
    const { username, password } = req.body as Partial<{ username: string; password: string }>;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Missing username or password' });
    }

    const admin = admins.find((entry) => entry.username === username || entry.email === username);
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isValidPassword = bcrypt.compareSync(password, admin.password);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = jwt.sign({ adminId: admin.id, role: admin.role }, JWT_SECRET, { expiresIn: '7d' });
    const { password: _password, ...safeAdmin } = admin;

    res.json({
      success: true,
      token,
      user: safeAdmin,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/dashboard', (_req: Request, res: Response) => {
  try {
    const totalRevenue = transactions
      .filter((transaction) => transaction.status === 'completed' && transaction.type === 'deposit')
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    const pendingWithdrawals = transactions.filter(
      (transaction) => transaction.type === 'withdraw' && transaction.status === 'pending',
    ).length;
    const pendingKyc = kycRequests.filter((request) => request.status === 'pending').length;
    const newUsers = users.filter((user) => user.status === 'pending').length;

    const recentActivities = [
      ...users.map((user) => ({
        id: `user-${user.id}`,
        action: 'New user registered',
        user: user.username,
        time: user.createdAt,
        amount: undefined as string | undefined,
      })),
      ...kycRequests.map((request) => ({
        id: `kyc-${request.id}`,
        action: 'KYC submitted',
        user: request.username,
        time: request.submittedAt,
        amount: undefined as string | undefined,
      })),
      ...transactions.map((transaction) => ({
        id: `tx-${transaction.id}`,
        action: transaction.type === 'deposit' ? 'Deposit request' : 'Withdrawal request',
        user: transaction.username,
        time: transaction.createdAt,
        amount: `${transaction.amount.toLocaleString()} ${transaction.currency}`,
      })),
      ...orders.map((order) => ({
        id: `order-${order.id}`,
        action: `${order.type === 'buy' ? 'Buy' : 'Sell'} order created`,
        user: order.username,
        time: order.createdAt,
        amount: `${order.total.toLocaleString()} USDT`,
      })),
    ]
      .sort((left, right) => parseTimestamp(right.time) - parseTimestamp(left.time))
      .slice(0, 6);

    res.json({
      success: true,
      stats: {
        totalUsers: users.length,
        totalRevenue,
        totalOrders: orders.length,
        activeSessions: users.filter((user) => user.status === 'active').length,
      },
      pendingTasks: [
        { id: 'kyc', task: 'KYC verification pending', count: pendingKyc, type: 'kyc' },
        { id: 'withdrawals', task: 'Withdrawal requests', count: pendingWithdrawals, type: 'withdraw' },
        { id: 'registrations', task: 'New user registrations', count: newUsers, type: 'user' },
      ],
      recentActivities,
      overview: {
        depositVolume: transactions
          .filter((transaction) => transaction.type === 'deposit')
          .reduce((sum, transaction) => sum + transaction.amount, 0),
        withdrawalVolume: transactions
          .filter((transaction) => transaction.type === 'withdraw')
          .reduce((sum, transaction) => sum + transaction.amount, 0),
        orderVolume: orders.reduce((sum, order) => sum + order.total, 0),
        updatedAt: getLatestActivityDate(),
      },
      users: users.map(sanitizeUser),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export const adminRouter = router;
