import { User, Transaction, Order, KYCRequest, Admin, DepositNetworkConfig, MarketOffer } from './types.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

const hashedPassword = bcrypt.hashSync('password123', 10);

export const users: User[] = [
  { id: 'U001', username: 'john_doe', email: 'john@example.com', phone: '+84 123 456 789', password: hashedPassword, status: 'active', kyc: 'verified', vipLevel: 4, balance: 1500.5, createdAt: '2026-03-15', lastLogin: '2026-03-24' },
  { id: 'U002', username: 'jane_smith', email: 'jane@example.com', phone: '+84 234 567 890', password: hashedPassword, status: 'active', kyc: 'pending', vipLevel: 2, balance: 2300, createdAt: '2026-03-16', lastLogin: '2026-03-24' },
  { id: 'U003', username: 'bob_wilson', email: 'bob@example.com', phone: '+84 345 678 901', password: hashedPassword, status: 'banned', kyc: 'none', vipLevel: 1, balance: 120, createdAt: '2026-03-17', lastLogin: '2026-03-22' },
  { id: 'U004', username: 'alice_brown', email: 'alice@example.com', phone: '+84 456 789 012', password: hashedPassword, status: 'active', kyc: 'verified', vipLevel: 6, balance: 5000.75, createdAt: '2026-03-18', lastLogin: '2026-03-25' },
  { id: 'U005', username: 'charlie_davis', email: 'charlie@example.com', phone: '+84 567 890 123', password: hashedPassword, status: 'pending', kyc: 'rejected', vipLevel: 1, balance: 80, createdAt: '2026-03-20', lastLogin: '2026-03-23' },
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
  { id: 'A001', username: 'admin', email: 'admin@apex.com', password: bcrypt.hashSync('admin123', 10), role: 'super_admin', createdAt: '2026-01-01' },
];

export const depositNetworks: DepositNetworkConfig[] = [
  {
    id: 'trc20',
    label: 'USDT(TRC20)',
    address: 'THbk8aaKaE9D7YznVPaXeuZDiaiiFR1ZPa',
    qrCode: '',
    updatedAt: '2026-03-25 12:00',
  },
  {
    id: 'omni',
    label: 'USDT(OMNI)',
    address: '1AbcDeFgHiJkLmNoPqRsTuVwXyZ1234567',
    qrCode: '',
    updatedAt: '2026-03-25 12:00',
  },
  {
    id: 'erc20',
    label: 'USDT(ERC20)',
    address: '0x9f85BF9b7856D701ae7A07A7Ecf3db6c6937A',
    qrCode: '',
    updatedAt: '2026-03-25 12:00',
  },
  {
    id: 'btc',
    label: 'BTC',
    address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    qrCode: '',
    updatedAt: '2026-03-25 12:00',
  },
  {
    id: 'eth',
    label: 'ETH',
    address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    qrCode: '',
    updatedAt: '2026-03-25 12:00',
  },
  {
    id: 'trx',
    label: 'TRX',
    address: 'T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWWB',
    qrCode: '',
    updatedAt: '2026-03-25 12:00',
  },
];

export const marketOffers: MarketOffer[] = [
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

export function generateId(prefix: string): string {
  return `${prefix}${uuidv4().slice(0, 8).toUpperCase()}`;
}
