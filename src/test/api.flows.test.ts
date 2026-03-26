import { afterEach, describe, expect, it, vi } from 'vitest';
import { authApi, kycApi, walletApi } from '../lib/api';

const mockFetch = vi.fn();

function mockJsonResponse(status: number, body: unknown) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: {
        'Content-Type': 'application/json',
      },
    }),
  );
}

describe('API client flow tests', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    mockFetch.mockReset();
  });

  it('register sends expected payload and parses response', async () => {
    mockFetch.mockImplementationOnce(() =>
      mockJsonResponse(200, {
        success: true,
        token: 'token-123',
        user: { id: 'U100', email: 'new@example.com' },
      }),
    );

    vi.stubGlobal('fetch', mockFetch);

    const result = await authApi.register({
      email: 'new@example.com',
      password: 'Password123!',
      username: 'new_user',
      phone: '+84 100 200 300',
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/auth/register',
      expect.objectContaining({
        method: 'POST',
      }),
    );

    const requestInit = mockFetch.mock.calls[0][1] as RequestInit;
    expect(JSON.parse(String(requestInit.body))).toEqual({
      email: 'new@example.com',
      password: 'Password123!',
      username: 'new_user',
      phone: '+84 100 200 300',
    });
    expect(result.success).toBe(true);
    expect(result.token).toBe('token-123');
  });

  it('createDeposit posts deposit request correctly', async () => {
    mockFetch.mockImplementationOnce(() =>
      mockJsonResponse(200, {
        success: true,
        message: 'Deposit request submitted',
        transaction: { id: 'TXN100', type: 'deposit' },
      }),
    );

    vi.stubGlobal('fetch', mockFetch);

    const result = await walletApi.createDeposit({
      userId: 'U001',
      amount: 1200,
      currency: 'USDT',
      paymentMethod: 'TRC20',
    });

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/wallet/deposit',
      expect.objectContaining({ method: 'POST' }),
    );

    const requestInit = mockFetch.mock.calls[0][1] as RequestInit;
    expect(JSON.parse(String(requestInit.body))).toEqual({
      userId: 'U001',
      amount: 1200,
      currency: 'USDT',
      paymentMethod: 'TRC20',
    });
    expect(result.transaction.id).toBe('TXN100');
  });

  it('createWithdraw posts withdraw request with bank info', async () => {
    mockFetch.mockImplementationOnce(() =>
      mockJsonResponse(200, {
        success: true,
        message: 'Withdrawal request submitted',
        transaction: { id: 'TXN200', type: 'withdraw' },
      }),
    );

    vi.stubGlobal('fetch', mockFetch);

    await walletApi.createWithdraw({
      userId: 'U001',
      amount: 300,
      currency: 'USDT',
      paymentMethod: 'Bank Transfer',
      bankName: 'Vietcombank',
      accountNumber: '1234567890',
    });

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/wallet/withdraw',
      expect.objectContaining({ method: 'POST' }),
    );

    const requestInit = mockFetch.mock.calls[0][1] as RequestInit;
    expect(JSON.parse(String(requestInit.body))).toEqual({
      userId: 'U001',
      amount: 300,
      currency: 'USDT',
      paymentMethod: 'Bank Transfer',
      bankName: 'Vietcombank',
      accountNumber: '1234567890',
    });
  });

  it('submit KYC sends document payload and handles success', async () => {
    mockFetch.mockImplementationOnce(() =>
      mockJsonResponse(200, {
        success: true,
        message: 'KYC submitted',
        request: { id: 'KYC100', status: 'pending' },
        user: { id: 'U001', kyc: 'pending' },
      }),
    );

    vi.stubGlobal('fetch', mockFetch);

    const result = await kycApi.submit({
      userId: 'U001',
      documentType: 'passport',
      documentNumber: 'P1234567',
      frontImage: 'data:image/png;base64,front',
      backImage: 'data:image/png;base64,back',
      selfieImage: 'data:image/png;base64,selfie',
    });

    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/kyc/submit',
      expect.objectContaining({ method: 'POST' }),
    );

    const requestInit = mockFetch.mock.calls[0][1] as RequestInit;
    expect(JSON.parse(String(requestInit.body))).toEqual({
      userId: 'U001',
      documentType: 'passport',
      documentNumber: 'P1234567',
      frontImage: 'data:image/png;base64,front',
      backImage: 'data:image/png;base64,back',
      selfieImage: 'data:image/png;base64,selfie',
    });
    expect(result.request.id).toBe('KYC100');
  });
});