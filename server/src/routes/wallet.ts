import { Request, Response, Router } from 'express';
import { depositNetworks, generateId, transactions } from '../models/database.js';
import type { TransactionStatus, TransactionType } from '../models/types.js';
import { applyTransactionStatus, findUserById, formatDateTime } from '../utils.js';

const router = Router();

router.get('/deposit-config', (_req: Request, res: Response) => {
  res.json({
    success: true,
    networks: depositNetworks,
  });
});

router.put('/deposit-config/:id', (req: Request, res: Response) => {
  try {
    const { label, address, qrCode = '' } = req.body as Partial<{
      label: string;
      address: string;
      qrCode: string;
    }>;

    const network = depositNetworks.find((entry) => entry.id === req.params.id);
    if (!network) {
      return res.status(404).json({ success: false, message: 'Deposit network not found' });
    }

    const normalizedLabel = label?.trim();
    const normalizedAddress = address?.trim();
    if (!normalizedLabel || !normalizedAddress) {
      return res.status(400).json({ success: false, message: 'Label and address are required' });
    }

    network.label = normalizedLabel;
    network.address = normalizedAddress;
    network.qrCode = qrCode.trim();
    network.updatedAt = formatDateTime();

    res.json({
      success: true,
      message: 'Deposit configuration updated',
      network,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/transactions', (req: Request, res: Response) => {
  try {
    const { type = 'all', status = 'all', search = '', userId } = req.query;
    const keyword = String(search).toLowerCase().trim();

    const filteredTransactions = transactions
      .filter((transaction) => (type === 'all' ? true : transaction.type === type))
      .filter((transaction) => (status === 'all' ? true : transaction.status === status))
      .filter((transaction) => (!userId ? true : transaction.userId === userId))
      .filter((transaction) => {
        if (!keyword) {
          return true;
        }

        return (
          transaction.username.toLowerCase().includes(keyword) ||
          transaction.id.toLowerCase().includes(keyword)
        );
      })
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

    res.json({
      success: true,
      transactions: filteredTransactions,
      total: filteredTransactions.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

function createTransaction(type: TransactionType, req: Request, res: Response) {
  const {
    userId,
    amount,
    currency = 'USDT',
    paymentMethod = type === 'deposit' ? 'TRC20' : 'Bank Transfer',
    bankName,
    accountNumber,
  } = req.body as Partial<{
    userId: string;
    amount: number;
    currency: string;
    paymentMethod: string;
    bankName: string;
    accountNumber: string;
  }>;

  if (!userId || typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid transaction request' });
  }

  const user = findUserById(userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (type === 'withdraw' && user.balance < amount) {
    return res.status(400).json({ success: false, message: 'Insufficient balance' });
  }

  const transaction = {
    id: generateId('TXN'),
    userId,
    username: user.username,
    type,
    amount,
    currency,
    paymentMethod,
    status: 'pending' as const,
    createdAt: formatDateTime(),
    bankName: bankName || '',
    accountNumber: accountNumber || '',
  };

  transactions.unshift(transaction);

  return res.status(201).json({
    success: true,
    message: `${type === 'deposit' ? 'Deposit' : 'Withdrawal'} submitted successfully`,
    transaction,
  });
}

router.post('/deposit', (req: Request, res: Response) => createTransaction('deposit', req, res));
router.post('/withdraw', (req: Request, res: Response) => createTransaction('withdraw', req, res));

router.put('/transactions/:id/status', (req: Request, res: Response) => {
  try {
    const { status } = req.body as Partial<{ status: TransactionStatus }>;

    if (status !== 'pending' && status !== 'completed' && status !== 'rejected') {
      return res.status(400).json({ success: false, message: 'Invalid transaction status' });
    }

    const transaction = transactions.find((entry) => entry.id === req.params.id);
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' });
    }

    const user = findUserById(transaction.userId);
    if (
      transaction.type === 'withdraw' &&
      status === 'completed' &&
      transaction.status !== 'completed' &&
      user &&
      user.balance < transaction.amount
    ) {
      return res.status(400).json({ success: false, message: 'User balance is not enough to approve this withdrawal' });
    }

    const result = applyTransactionStatus(transaction, status);

    res.json({
      success: true,
      message: 'Transaction status updated',
      transaction,
      user: result.user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export const walletRouter = router;
