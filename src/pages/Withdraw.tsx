import React, { useState } from 'react';
import { ChevronLeft, ClipboardList } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { walletApi } from '../lib/api';
import { getStoredUser } from '../lib/session';

interface WithdrawProps {
  onBack: () => void;
  onNavigateToWithdrawHistory: () => void;
  vndBalance: number;
}

const Withdraw: React.FC<WithdrawProps> = ({ onBack, onNavigateToWithdrawHistory, vndBalance }) => {
  const { t } = useLanguage();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const currentUser = getStoredUser();

  // Mock bank data - in a real app this would come from the bank link state
  const bankInfo = {
    fullName: currentUser?.username || 'Guest',
    phone: currentUser?.phone || '--',
    accountNumber: '1234567890',
    bankName: 'Vietcombank',
  };

  const handleSubmit = async () => {
    const parsedAmount = Number(amount);

    if (!currentUser) {
      setError('Please log in again');
      return;
    }

    if (!parsedAmount || parsedAmount <= 0) {
      setError('Vui lòng nhập số tiền hợp lệ');
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await walletApi.createWithdraw({
        userId: currentUser.id,
        amount: parsedAmount,
        currency: 'USDT',
        paymentMethod: 'Bank Transfer',
        bankName: bankInfo.bankName,
        accountNumber: bankInfo.accountNumber,
      });

      setMessage(response.message);
      setAmount('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Withdraw submit failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">{t('withdraw')}</h1>
        <button onClick={onNavigateToWithdrawHistory} className="p-1">
          <ClipboardList size={22} className="text-gray-600" />
        </button>
      </div>

      <div className="w-full p-6 space-y-6">
        {/* Balance Section */}
        <div className="space-y-1">
          <p className="text-3xl font-bold text-gray-900">
            {vndBalance.toLocaleString('vi-VN')}.65
          </p>
          <p className="text-sm text-gray-400 font-medium">{t('balance')}</p>
          <p className="text-sm text-gray-400 font-medium">VND</p>
        </div>

        {/* Info Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-50">
            <InfoRow label={t('full_name')} value={bankInfo.fullName} />
            <InfoRow label={t('phone')} value={bankInfo.phone} />
            <InfoRow label={t('account_number')} value={bankInfo.accountNumber} />
            <InfoRow label={t('bank_name')} value={bankInfo.bankName} />
            
            <div className="flex items-center justify-between p-5">
              <span className="text-sm font-bold text-gray-800 shrink-0">{t('withdraw_amount')}</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={t('withdraw_amount_placeholder')}
                className="w-full text-right bg-transparent focus:outline-none text-sm text-gray-800 placeholder:text-gray-300 ml-4"
              />
            </div>
          </div>
        </div>

        {/* Confirm Button */}
        <div className="pt-8">
          {error && (
            <div className="mb-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-500">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-4 rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-600">
              {message}
            </div>
          )}
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-400 text-white font-bold rounded-full shadow-lg shadow-blue-200 active:scale-[0.99] transition-all text-lg"
          >
            {loading ? 'Submitting...' : t('confirm')}
          </button>
        </div>
      </div>
    </div>
  );
};

const InfoRow = ({ label, value }: { label: string, value: string }) => (
  <div className="flex items-center justify-between p-5">
    <span className="text-sm font-bold text-gray-800">{label}</span>
    <span className="text-sm text-gray-500 font-medium">{value}</span>
  </div>
);

export default Withdraw;
