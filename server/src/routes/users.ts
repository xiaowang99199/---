import { Request, Response, Router } from 'express';
import { users } from '../models/database.js';
import { sanitizeUser } from '../utils.js';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  try {
    const { search, status, kyc, page = 1, limit = 10 } = req.query;
    let filteredUsers = [...users];

    if (search) {
      const searchLower = (search as string).toLowerCase();
      filteredUsers = filteredUsers.filter((user) =>
        user.username.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower) ||
        user.phone.includes(search as string),
      );
    }

    if (status && status !== 'all') {
      filteredUsers = filteredUsers.filter((user) => user.status === status);
    }

    if (kyc && kyc !== 'all') {
      filteredUsers = filteredUsers.filter((user) => user.kyc === kyc);
    }

    const pageNumber = Number(page) || 1;
    const limitNumber = Number(limit) || 10;
    const startIndex = (pageNumber - 1) * limitNumber;
    const endIndex = startIndex + limitNumber;
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

    res.json({
      success: true,
      users: paginatedUsers.map(sanitizeUser),
      total: filteredUsers.length,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(filteredUsers.length / limitNumber),
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const user = users.find((entry) => entry.id === req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ success: true, user: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id/ban', (req: Request, res: Response) => {
  try {
    const user = users.find((entry) => entry.id === req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    user.status = user.status === 'banned' ? 'active' : 'banned';
    res.json({
      success: true,
      message: `User ${user.status === 'banned' ? 'banned' : 'unbanned'} successfully`,
      user: sanitizeUser(user),
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id/balance', (req: Request, res: Response) => {
  try {
    const { balance } = req.body as Partial<{ balance: number }>;
    const user = users.find((entry) => entry.id === req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    if (typeof balance !== 'number' || Number.isNaN(balance)) {
      return res.status(400).json({ error: 'Invalid balance value' });
    }

    user.balance = balance;
    res.json({ success: true, message: 'Balance updated', user: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id/vip-level', (req: Request, res: Response) => {
  try {
    const { vipLevel } = req.body as Partial<{ vipLevel: number }>;
    const user = users.find((entry) => entry.id === req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (vipLevel === undefined || !Number.isInteger(vipLevel) || vipLevel < 1 || vipLevel > 9) {
      return res.status(400).json({ error: 'VIP level must be between 1 and 9' });
    }

    const normalizedVipLevel = vipLevel as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
    user.vipLevel = normalizedVipLevel;
    res.json({ success: true, message: 'VIP level updated', user: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export const userRouter = router;
