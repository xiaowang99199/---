export type UserStatus = 'active' | 'banned' | 'pending';
export type UserKycStatus = 'none' | 'pending' | 'verified' | 'rejected';
export type TransactionType = 'deposit' | 'withdraw';
export type TransactionStatus = 'pending' | 'completed' | 'rejected';
export type OrderType = 'buy' | 'sell';
export type OrderStatus = 'pending' | 'completed' | 'cancelled';
export type DocumentType = 'passport' | 'id_card' | 'drivers_license';
export type KycRequestStatus = 'pending' | 'verified' | 'rejected';
export type AdminRole = 'super_admin' | 'admin';

export interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  status: UserStatus;
  kyc: UserKycStatus;
  balance: number;
  createdAt: string;
  lastLogin: string;
}

export interface Transaction {
  id: string;
  userId: string;
  username: string;
  type: TransactionType;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: TransactionStatus;
  createdAt: string;
  completedAt?: string;
  bankName?: string;
  accountNumber?: string;
}

export interface Order {
  id: string;
  userId: string;
  username: string;
  type: OrderType;
  crypto: string;
  amount: number;
  price: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface KYCRequest {
  id: string;
  userId: string;
  username: string;
  documentType: DocumentType;
  documentNumber: string;
  frontImage: string;
  backImage: string;
  selfieImage: string;
  status: KycRequestStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

export interface Admin {
  id: string;
  username: string;
  email: string;
  password: string;
  role: AdminRole;
  createdAt: string;
}

export type SafeUser = Omit<User, 'password'>;
