import { User, Transaction, Order, KYCRequest, Admin } from './types.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

const hashedPassword = bcrypt.hashSync('password123', 10);
const adminPassword = bcrypt.hashSync('admin', 10);

export const users: User[] = [
  { id: 'U000', username: 'admin', email: 'admin@example.com', phone: '+84 000 000 000', password: adminPassword, status: 'active', kyc: 'verified', balance: 99999, createdAt: '2026-01-01', lastLogin: '2026-03-25' },
  { id: 'U001', username: 'john_doe', email: 'john@example.com', phone: '+84 123 456 789', password: hashedPassword, status: 'active', kyc: 'verified', balance: 1500.5, createdAt: '2026-03-15', lastLogin: '2026-03-24' },
  { id: 'U002', username: 'jane_smith', email: 'jane@example.com', phone: '+84 234 567 890', password: hashedPassword, status: 'active', kyc: 'pending', balance: 2300, createdAt: '2026-03-16', lastLogin: '2026-03-24' },
  { id: 'U003', username: 'bob_wilson', email: 'bob@example.com', phone: '+84 345 678 901', password: hashedPassword, status: 'banned', kyc: 'none', balance: 120, createdAt: '2026-03-17', lastLogin: '2026-03-22' },
  { id: 'U004', username: 'alice_brown', email: 'alice@example.com', phone: '+84 456 789 012', password: hashedPassword, status: 'active', kyc: 'verified', balance: 5000.75, createdAt: '2026-03-18', lastLogin: '2026-03-25' },
  { id: 'U005', username: 'charlie_davis', email: 'charlie@example.com', phone: '+84 567 890 123', password: hashedPassword, status: 'pending', kyc: 'rejected', balance: 80, createdAt: '2026-03-20', lastLogin: '2026-03-23' },
];

export const transactions: Transaction[] = [
  { id: 'TXN001', userId: 'U001', username: 'john_doe', type: 'deposit', amount: 500, currency: 'USDT', paymentMethod: 'TRC20', status: 'completed', createdAt: '2026-03-24 10:30', completedAt: '2026-03-24 10:35', bankName: 'Vietcombank', accountNumber: '1234567890' },
  { id: 'TXN002', userId: 'U002', username: 'jane_smith', type: 'withdraw', amount: 200, currency: 'USDT', paymentMethod: 'Bank Transfer', status: 'pending', createdAt: '2026-03-25 11:00', bankName: 'BIDV', accountNumber: '0987654321' },
  { id: 'TXN003', userId: 'U003', username: 'bob_wilson', type: 'deposit', amount: 300, currency: 'USDT', paymentMethod: 'Crypto', status: 'completed', createdAt: '2026-03-23 09:15', completedAt: '2026-03-23 09:20' },
  { id: 'TXN004', userId: 'U004', username: 'alice_brown', type: 'withdraw', amount: 150, currency: 'USDT', paymentMethod: 'Bank Transfer', status: 'rejected', createdAt: '2026-03-24 16:00', completedAt: '2026-03-24 16:30', bankName: 'Agribank', accountNumber: '1122334455' },
  { id: 'TXN005', userId: 'U005', username: 'charlie_davis', type: 'deposit', amount: 800, currency: 'USDT', paymentMethod: 'TRC20', status: 'pending', createdAt: '2026-03-25 12:00', bankName: 'Techcombank', accountNumber: '5566778899' },
  { id: 'TXN006', userId: 'U001', username: 'john_doe', type: 'withdraw', amount: 100, currency: 'USDT', paymentMethod: 'Bank Transfer', status: 'completed', createdAt: '2026-03-22 14:00', completedAt: '2026-03-22 14:15', bankName: 'Vietcombank', accountNumber: '1234567890' },
];

export const orders: Order[] = [
  { id: 'ORD001', userId: 'U001', username: 'john_doe', type: 'buy', crypto: 'BTC', amount: 0.05, price: 65000, total: 3250, status: 'completed', createdAt: '2026-03-24 10:00' },
  { id: 'ORD002', userId: 'U002', username: 'jane_smith', type: 'sell', crypto: 'ETH', amount: 2.5, price: 2800, total: 7000, status: 'pending', createdAt: '2026-03-25 11:30' },
  { id: 'ORD003', userId: 'U004', username: 'alice_brown', type: 'buy', crypto: 'BTC', amount: 0.1, price: 65500, total: 6550, status: 'completed', createdAt: '2026-03-23 15:00' },
  { id: 'ORD004', userId: 'U003', username: 'bob_wilson', type: 'sell', crypto: 'USDT', amount: 1000, price: 1, total: 1000, status: 'cancelled', createdAt: '2026-03-22 09:00' },
];

export const kycRequests: KYCRequest[] = [
  { id: 'KYC001', userId: 'U002', username: 'jane_smith', documentType: 'passport', documentNumber: 'P1234567', frontImage: 'passport_front.jpg', backImage: 'passport_back.jpg', selfieImage: 'selfie.jpg', status: 'pending', submittedAt: '2026-03-24 14:00' },
  { id: 'KYC002', userId: 'U005', username: 'charlie_davis', documentType: 'id_card', documentNumber: 'ID9876543', frontImage: 'id_front.jpg', backImage: 'id_back.jpg', selfieImage: 'selfie.jpg', status: 'rejected', submittedAt: '2026-03-22 10:00', reviewedAt: '2026-03-22 16:00', reviewedBy: 'Admin', rejectionReason: 'Image quality too low' },
];

export const admins: Admin[] = [
  { id: 'A001', username: 'admin', email: 'admin@apex.com', password: bcrypt.hashSync('admin', 10), role: 'super_admin', createdAt: '2026-01-01' },
];

export function generateId(prefix: string): string {
  return `${prefix}${uuidv4().slice(0, 8).toUpperCase()}`;
}
