import { orders, transactions, users } from './models/database.js';
import type { SafeUser, Transaction, TransactionStatus, User, UserKycStatus } from './models/types.js';

export function formatDate(date = new Date()): string {
  return date.toISOString().split('T')[0];
}

export function formatDateTime(date = new Date()): string {
  return date.toISOString().slice(0, 16).replace('T', ' ');
}

export function sanitizeUser(user: User): SafeUser {
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

export function findUserById(userId: string): User | undefined {
  return users.find((user) => user.id === userId);
}

export function updateUserKycStatus(userId: string, status: UserKycStatus): SafeUser | undefined {
  const user = findUserById(userId);
  if (!user) {
    return undefined;
  }

  user.kyc = status;
  return sanitizeUser(user);
}

export function applyTransactionStatus(
  transaction: Transaction,
  nextStatus: TransactionStatus,
): { user?: SafeUser; changedBalance: boolean } {
  const user = findUserById(transaction.userId);
  const wasCompleted = transaction.status === 'completed';
  const willBeCompleted = nextStatus === 'completed';
  let changedBalance = false;

  if (user && wasCompleted !== willBeCompleted) {
    const delta = Number(transaction.amount) || 0;

    if (willBeCompleted) {
      if (transaction.type === 'deposit') {
        user.balance += delta;
      } else {
        user.balance = Math.max(user.balance - delta, 0);
      }
    } else if (wasCompleted) {
      if (transaction.type === 'deposit') {
        user.balance = Math.max(user.balance - delta, 0);
      } else {
        user.balance += delta;
      }
    }

    changedBalance = true;
  }

  transaction.status = nextStatus;
  transaction.completedAt = nextStatus === 'pending' ? undefined : formatDateTime();

  return {
    user: user ? sanitizeUser(user) : undefined,
    changedBalance,
  };
}

export function parseTimestamp(value: string): number {
  const normalizedValue = value.includes('T') ? value : value.replace(' ', 'T');
  const timestamp = Date.parse(normalizedValue);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

export function getLatestActivityDate(): string {
  const timestamps = [
    ...users.map((user) => user.lastLogin),
    ...transactions.map((transaction) => transaction.createdAt),
    ...orders.map((order) => order.createdAt),
  ].sort((left, right) => parseTimestamp(right) - parseTimestamp(left));

  return timestamps[0] ?? formatDateTime();
}
