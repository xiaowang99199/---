import React from 'react';
import { ChevronLeft, ReceiptText } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface WithdrawHistoryProps {
  onBack: () => void;
}

interface WithdrawalRecord {
  id: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  status: 'success' | 'failed' | 'processing';
  time: string;
}

const WithdrawHistory: React.FC<WithdrawHistoryProps> = ({ onBack }) => {
  const { t } = useLanguage();

  // Mock data for withdrawal history
  const history: WithdrawalRecord[] = [
    {
      id: 'WDR20260323001',
      amount: 1000000,
      bankName: 'Vietcombank',
      accountNumber: '1234567890',
      status: 'success',
      time: '2026-03-23 10:30:45',
    },
    {
      id: 'WDR20260322045',
      amount: 500000,
      bankName: 'Techcombank',
      accountNumber: '0987654321',
      status: 'failed',
      time: '2026-03-22 15:20:12',
    },
    {
      id: 'WDR20260321112',
      amount: 2000000,
      bankName: 'MB Bank',
      accountNumber: '1122334455',
      status: 'processing',
      time: '2026-03-21 09:15:33',
    },
    {
      id: 'WDR20260320089',
      amount: 300000,
      bankName: 'VietinBank',
      accountNumber: '5544332211',
      status: 'success',
      time: '2026-03-20 18:45:00',
    },
  ];

  const getStatusColor = (status: WithdrawalRecord['status']) => {
    switch (status) {
      case 'success':
        return 'text-green-500 bg-green-50';
      case 'failed':
        return 'text-red-500 bg-red-50';
      case 'processing':
        return 'text-orange-500 bg-orange-50';
      default:
        return 'text-gray-500 bg-gray-50';
    }
  };

  const getStatusLabel = (status: WithdrawalRecord['status']) => {
    switch (status) {
      case 'success':
        return t('withdraw_status_success');
      case 'failed':
        return t('withdraw_status_failed');
      case 'processing':
        return t('withdraw_status_processing');
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-8">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <button onClick={onBack} className="p-1 -ml-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">{t('withdraw_history')}</h1>
        <div className="w-8" /> {/* Spacer */}
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {history.length > 0 ? (
          history.map((record) => (
            <div 
              key={record.id} 
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col space-y-3"
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                    <ReceiptText size={18} className="text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">{record.bankName}</p>
                    <p className="text-xs text-gray-400">{record.accountNumber}</p>
                  </div>
                </div>
                <div className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                  getStatusColor(record.status)
                )}>
                  {getStatusLabel(record.status)}
                </div>
              </div>

              <div className="h-px bg-gray-50 w-full" />

              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <p className="text-[10px] text-gray-400 uppercase font-medium">{t('withdraw_time')}</p>
                  <p className="text-xs text-gray-500 font-medium">{record.time}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-400 uppercase font-medium">{t('withdraw_amount')}</p>
                  <p className="text-lg font-bold text-gray-900">
                    -{record.amount.toLocaleString()} <span className="text-xs font-medium text-gray-400">VND</span>
                  </p>
                </div>
              </div>
              
              <div className="flex justify-start">
                <p className="text-[10px] text-gray-300 font-mono">{record.id}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
              <ReceiptText size={40} className="text-gray-300" />
            </div>
            <p className="text-gray-400 font-medium">{t('no_history')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WithdrawHistory;
