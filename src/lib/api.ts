import { getConfig } from '../config/api';

export type UserStatus = 'active' | 'banned' | 'pending';
export type UserKycStatus = 'none' | 'pending' | 'verified' | 'rejected';
export type UserVipLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type TransactionType = 'deposit' | 'withdraw';
export type TransactionStatus = 'pending' | 'completed' | 'rejected';
export type OrderType = 'buy' | 'sell';
export type OrderStatus = 'pending' | 'completed' | 'cancelled';
export type KycRequestStatus = 'pending' | 'verified' | 'rejected';

export interface AppUser {
  id: string;
  username: string;
  email: string;
  phone: string;
  status: UserStatus;
  kyc: UserKycStatus;
  vipLevel: UserVipLevel;
  balance: number;
  createdAt: string;
  lastLogin: string;
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: 'super_admin' | 'admin';
  createdAt: string;
}

export interface WalletTransaction {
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

export interface DepositNetworkConfig {
  id: string;
  label: string;
  address: string;
  qrCode: string;
  updatedAt: string;
}

export interface TradeOrder {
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

export interface KycRequest {
  id: string;
  userId: string;
  username: string;
  email: string;
  phone: string;
  documentType: 'passport' | 'id_card' | 'drivers_license';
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

export interface MarketOffer {
  id: string;
  countdown: string;
  email: string;
  unitPrice: number;
  quantity: number;
  available: number;
  minLimit: number;
  maxLimit: number;
  percentage: string;
}

export interface DashboardActivity {
  id: string;
  action: string;
  user: string;
  time: string;
  amount?: string;
}

export interface DashboardTask {
  id: string;
  task: string;
  count: number;
  type: string;
}

export interface DashboardResponse {
  success: boolean;
  stats: {
    totalUsers: number;
    totalRevenue: number;
    totalOrders: number;
    activeSessions: number;
  };
  pendingTasks: DashboardTask[];
  recentActivities: DashboardActivity[];
  overview: {
    depositVolume: number;
    withdrawalVolume: number;
    orderVolume: number;
    updatedAt: string;
  };
  users: AppUser[];
}

function buildQuery(params?: Record<string, string | number | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === '') {
      return;
    }
    searchParams.set(key, String(value));
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const config = getConfig();
  const headers = new Headers(options.headers);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${config.apiUrl}${path}`, {
    ...options,
    headers,
  });

  const data = (await response.json()) as T & { error?: string; message?: string };

  if (!response.ok) {
    throw new Error(data.error || data.message || 'Request failed');
  }

  return data as T;
}

export const authApi = {
  login: (identifier: string, password: string) =>
    apiRequest<{ success: boolean; token: string; user: AppUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  register: (payload: {
    username?: string;
    email: string;
    password: string;
    phone?: string;
  }) =>
    apiRequest<{ success: boolean; token: string; user: AppUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const adminApi = {
  login: (username: string, password: string) =>
    apiRequest<{ success: boolean; token: string; user: AdminUser }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  getDashboard: () => apiRequest<DashboardResponse>('/admin/dashboard'),
};

export const usersApi = {
  list: (params?: {
    search?: string;
    status?: string;
    kyc?: string;
    page?: number;
    limit?: number;
  }) =>
    apiRequest<{ success: boolean; users: AppUser[]; total: number; page: number; totalPages: number }>(
      `/users${buildQuery(params)}`,
    ),
  getById: (id: string) =>
    apiRequest<{ success: boolean; user: AppUser }>(`/users/${id}`),
  toggleBan: (id: string) =>
    apiRequest<{ success: boolean; user: AppUser; message: string }>(`/users/${id}/ban`, {
      method: 'PUT',
    }),
  updateBalance: (id: string, balance: number) =>
    apiRequest<{ success: boolean; user: AppUser; message: string }>(`/users/${id}/balance`, {
      method: 'PUT',
      body: JSON.stringify({ balance }),
    }),
  updateVipLevel: (id: string, vipLevel: UserVipLevel) =>
    apiRequest<{ success: boolean; user: AppUser; message: string }>(`/users/${id}/vip-level`, {
      method: 'PUT',
      body: JSON.stringify({ vipLevel }),
    }),
};

export const kycApi = {
  list: (params?: { status?: string; search?: string }) =>
    apiRequest<{ success: boolean; requests: KycRequest[]; total: number }>(`/kyc${buildQuery(params)}`),
  submit: (payload: {
    userId: string;
    documentType: 'passport' | 'id_card' | 'drivers_license';
    documentNumber: string;
    frontImage: string;
    backImage: string;
    selfieImage?: string;
  }) =>
    apiRequest<{ success: boolean; request: KycRequest; user: AppUser; message: string }>('/kyc/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  review: (id: string, status: 'verified' | 'rejected', rejectionReason?: string) =>
    apiRequest<{ success: boolean; request: KycRequest; user?: AppUser; message: string }>(`/kyc/${id}/review`, {
      method: 'PUT',
      body: JSON.stringify({ status, rejectionReason }),
    }),
};

export const walletApi = {
  getDepositNetworks: () =>
    apiRequest<{ success: boolean; networks: DepositNetworkConfig[] }>('/wallet/deposit-config'),
  updateDepositNetwork: (id: string, payload: { label: string; address: string; qrCode?: string }) =>
    apiRequest<{ success: boolean; network: DepositNetworkConfig; message: string }>(`/wallet/deposit-config/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  list: (params?: { type?: string; status?: string; search?: string; userId?: string }) =>
    apiRequest<{ success: boolean; transactions: WalletTransaction[]; total: number }>(
      `/wallet/transactions${buildQuery(params)}`,
    ),
  createDeposit: (payload: {
    userId: string;
    amount: number;
    currency?: string;
    paymentMethod?: string;
  }) =>
    apiRequest<{ success: boolean; transaction: WalletTransaction; message: string }>('/wallet/deposit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  createWithdraw: (payload: {
    userId: string;
    amount: number;
    currency?: string;
    paymentMethod?: string;
    bankName?: string;
    accountNumber?: string;
  }) =>
    apiRequest<{ success: boolean; transaction: WalletTransaction; message: string }>('/wallet/withdraw', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStatus: (id: string, status: TransactionStatus) =>
    apiRequest<{ success: boolean; transaction: WalletTransaction; user?: AppUser; message: string }>(
      `/wallet/transactions/${id}/status`,
      {
        method: 'PUT',
        body: JSON.stringify({ status }),
      },
    ),
};

export const ordersApi = {
  list: (params?: { type?: string; status?: string; coin?: string; search?: string; userId?: string }) =>
    apiRequest<{ success: boolean; orders: TradeOrder[]; total: number }>(`/orders${buildQuery(params)}`),
  create: (payload: {
    userId: string;
    type: OrderType;
    crypto: string;
    amount: number;
    price: number;
  }) =>
    apiRequest<{ success: boolean; order: TradeOrder; message: string }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMarkets: () =>
    apiRequest<{ success: boolean; offers: MarketOffer[] }>('/orders/markets'),
  updateStatus: (id: string, status: OrderStatus) =>
    apiRequest<{ success: boolean; order: TradeOrder; message: string }>(`/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
};

export const marketOffersApi = {
  list: () =>
    apiRequest<{ success: boolean; offers: MarketOffer[] }>('/orders/markets'),
  create: (payload: Omit<MarketOffer, 'id'>) =>
    apiRequest<{ success: boolean; offer: MarketOffer }>('/orders/markets', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: Partial<Omit<MarketOffer, 'id'>>) =>
    apiRequest<{ success: boolean; offer: MarketOffer }>(`/orders/markets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id: string) =>
    apiRequest<{ success: boolean; message: string }>(`/orders/markets/${id}`, {
      method: 'DELETE',
    }),
};
