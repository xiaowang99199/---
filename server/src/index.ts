import express, { Request, Response } from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth.js';
import { userRouter } from './routes/users.js';
import { kycRouter } from './routes/kyc.js';
import { walletRouter } from './routes/wallet.js';
import { orderRouter } from './routes/orders.js';
import { adminRouter } from './routes/admin.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/kyc', kycRouter);
app.use('/api/wallet', walletRouter);
app.use('/api/orders', orderRouter);
app.use('/api/admin', adminRouter);

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
