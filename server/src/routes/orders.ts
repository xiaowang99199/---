import { Request, Response, Router } from 'express';
import { generateId, marketOffers, orders } from '../models/database.js';
import type { OrderStatus, OrderType } from '../models/types.js';
import { findUserById, formatDateTime } from '../utils.js';

const router = Router();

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

router.post('/markets', (req: Request, res: Response) => {
  try {
    const { countdown, email, unitPrice, quantity, available, minLimit, maxLimit, percentage } =
      req.body as Partial<{
        countdown: string;
        email: string;
        unitPrice: number;
        quantity: number;
        available: number;
        minLimit: number;
        maxLimit: number;
        percentage: string;
      }>;

    if (!email || unitPrice === undefined || quantity === undefined ||
        available === undefined || minLimit === undefined || maxLimit === undefined) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const offer = {
      id: generateId('MKT'),
      countdown: countdown ?? '08:00:00',
      email,
      unitPrice,
      quantity,
      available,
      minLimit,
      maxLimit,
      percentage: percentage ?? '+0.00%',
    };

    marketOffers.push(offer);

    res.status(201).json({ success: true, offer });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.put('/markets/:id', (req: Request, res: Response) => {
  try {
    const offer = marketOffers.find((o) => o.id === req.params.id);
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Market offer not found' });
    }

    const { countdown, email, unitPrice, quantity, available, minLimit, maxLimit, percentage } =
      req.body as Partial<{
        countdown: string;
        email: string;
        unitPrice: number;
        quantity: number;
        available: number;
        minLimit: number;
        maxLimit: number;
        percentage: string;
      }>;

    if (countdown !== undefined) offer.countdown = countdown;
    if (email !== undefined) offer.email = email;
    if (unitPrice !== undefined) offer.unitPrice = unitPrice;
    if (quantity !== undefined) offer.quantity = quantity;
    if (available !== undefined) offer.available = available;
    if (minLimit !== undefined) offer.minLimit = minLimit;
    if (maxLimit !== undefined) offer.maxLimit = maxLimit;
    if (percentage !== undefined) offer.percentage = percentage;

    res.json({ success: true, offer });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.delete('/markets/:id', (req: Request, res: Response) => {
  try {
    const index = marketOffers.findIndex((o) => o.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Market offer not found' });
    }
    marketOffers.splice(index, 1);
    res.json({ success: true, message: 'Market offer deleted' });
  } catch {
    res.status(500).json({ success: false, message: 'Server error' });
  }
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
