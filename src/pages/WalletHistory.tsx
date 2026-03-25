import React, { useState } from 'react';
import { ChevronLeft, ReceiptText } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface WalletHistoryProps {
  onBack: () => void;
}

const WalletHistory: React.FC<WalletHistoryProps> = ({ onBack }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('Mua và bán USDT');

  const tabs = ['Mua và bán USDT', 'Nạp tiền', 'Rút tiền'];

  const transactions = [
    { id: 'T2026011518514076066', amount: '56.15 USDT', time: '2026-01-15 18:51:40', status: 'Đang tiến hành' },
    { id: 'T2026011518505483794', amount: '54.15 USDT', time: '2026-01-15 18:50:54', status: 'Đang tiến hành' },
    { id: 'T2026011110130072893', amount: '41224.35 USDT', time: '2026-01-11 10:13:00', status: 'Đang tiến hành' },
    { id: 'T202601081221181017', amount: '53.80 USDT', time: '2026-01-08 12:21:11', status: 'Đang tiến hành' },
    { id: 'T2026010722412621074', amount: '109.37 USDT', time: '2026-01-07 22:41:26', status: 'Đang tiến hành' },
    { id: 'T2026010722342899194', amount: '72.24 USDT', time: '2026-01-07 22:34:28', status: 'Đang tiến hành' },
    { id: 'T2026010313101700792', amount: '109.04 USDT', time: '2026-01-03 13:10:17', status: 'Đang tiến hành' },
  ];

  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">Nhật ký tiền vốn</h1>
        <div className="w-8" /> {/* Spacer */}
      </div>

      {/* Balance Card */}
      <div className="p-4">
        <div className="bg-white border border-blue-100 rounded-xl p-5 shadow-sm flex justify-between items-start">
          <div className="space-y-1">
            <p className="text-sm text-gray-500 font-medium">Số dư tài khoản</p>
            <p className="text-2xl font-bold text-gray-900">2273542.33</p>
            <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">USDT</p>
          </div>
          <div className="text-right space-y-1">
            <p className="text-sm text-gray-500 font-medium">≈</p>
            <p className="text-2xl font-bold text-gray-900">57043177059.70</p>
            <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">VND</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 bg-white">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "flex-1 py-4 text-sm font-bold transition-colors relative",
              activeTab === tab ? "text-gray-900" : "text-gray-400"
            )}
          >
            {tab}
            {activeTab === tab && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-blue-500 rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Transaction List */}
      <div className="min-h-[400px]">
        {(activeTab === 'Mua và bán USDT' && transactions.length > 0) ? (
          <div className="divide-y divide-gray-100">
            {transactions.map((tx, i) => (
              <div key={i} className="p-4 bg-white space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-xs text-gray-400 font-medium tracking-tight">{tx.id}</span>
                  <span className="text-xs text-gray-500 font-medium">{tx.time}</span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-lg font-bold text-gray-900">{tx.amount}</span>
                  <span className="text-xs text-gray-600 font-medium">{tx.status}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex justify-center py-6">
            <p className="text-sm text-gray-400 font-medium">{t('no_data')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletHistory;
