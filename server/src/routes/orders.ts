import { Request, Response, Router } from 'express';
import { generateId, orders } from '../models/database.js';
import type { OrderStatus, OrderType } from '../models/types.js';
import { findUserById, formatDateTime } from '../utils.js';

const router = Router();

const marketOffers = [
  {
    id: 'MKT001',
    countdown: '07:48:17',
    email: 'adva******us@sina.com',
    unitPrice: 27657.99,
    quantity: 2315000,
    available: 2290266.73,
    minLimit: 50,
    maxLimit: 500,
    percentage: '+10.24%',
  },
  {
    id: 'MKT002',
    countdown: '07:47:32',
    email: 'cent******tt.net',
    unitPrice: 27686.39,
    quantity: 2539600,
    available: 2508310.85,
    minLimit: 100,
    maxLimit: 1000,
    percentage: '+10.35%',
  },
  {
    id: 'MKT003',
    countdown: '07:46:52',
    email: 'flah********tod@sina.com',
    unitPrice: 27715.42,
    quantity: 1985000,
    available: 1950266.73,
    minLimit: 50,
    maxLimit: 500,
    percentage: '+10.47%',
  },
];

router.get('/', (req: Request, res: Response) => {
  try {
    const { type = 'all', status = 'all', coin = 'all', search = '', userId } = req.query;
    const keyword = String(search).toLowerCase().trim();

    const filteredOrders = orders
      .filter((order) => (type === 'all' ? true : order.type === type))
      .filter((order) => (status === 'all' ? true : order.status === status))
      .filter((order) => (coin === 'all' ? true : order.crypto === coin))
      .filter((order) => (!userId ? true : order.userId === userId))
      .filter((order) => {
        if (!keyword) {
          return true;
        }

        return (
          order.username.toLowerCase().includes(keyword) ||
          order.id.toLowerCase().includes(keyword) ||
          order.crypto.toLowerCase().includes(keyword)
        );
      })
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

    res.json({
      success: true,
      orders: filteredOrders,
      total: filteredOrders.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/markets', (_req: Request, res: Response) => {
  res.json({
    success: true,
    offers: marketOffers,
  });
});

router.post('/', (req: Request, res: Response) => {
  try {
    const {
      userId,
      type = 'sell',
      crypto = 'USDT',
      amount,
      price,
    } = req.body as Partial<{
      userId: string;
      type: OrderType;
      crypto: string;
      amount: number;
      price: number;
    }>;

    if (!userId || !amount || !price) {
      return res.status(400).json({ success: false, message: 'Missing required order fields' });
    }

    const user = findUserById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const order = {
      id: generateId('ORD'),
      userId,
      username: user.username,
      type,
      crypto,
      amount,
      price,
      total: Number((amount * price).toFixed(2)),
      status: 'pending' as const,
      createdAt: formatDateTime(),
    };

    orders.unshift(order);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.put('/:id/status', (req: Request, res: Response) => {
  try {
    const { status } = req.body as Partial<{ status: OrderStatus }>;

    if (status !== 'pending' && status !== 'completed' && status !== 'cancelled') {
      return res.status(400).json({ success: false, message: 'Invalid order status' });
    }

    const order = orders.find((entry) => entry.id === req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.status = status;

    res.json({
      success: true,
      message: 'Order status updated',
      order,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export const orderRouter = router;
