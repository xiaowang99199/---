import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AccountDetailsProps {
  onBack: () => void;
}

const AccountDetails: React.FC<AccountDetailsProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'buy_sell' | 'deposit' | 'withdraw'>('buy_sell');

  // Customer balance logic
  const usdtBalance = 300;
  const exchangeRate = 2700;
  const vndBalance = usdtBalance * exchangeRate;

  const tabs = [
    { id: 'buy_sell', label: 'Mua và bán USDT' },
    { id: 'deposit', label: 'Nạp tiền' },
    { id: 'withdraw', label: 'Rút tiền' },
  ];

  const transactions = [
    { id: 'T2026011518514076066', amount: '56.15', unit: 'USDT', time: '2026-01-15 18:51:40', status: 'Đang tiến hành' },
    { id: 'T2026011518505483794', amount: '54.15', unit: 'USDT', time: '2026-01-15 18:50:54', status: 'Đang tiến hành' },
    { id: 'T2026011110130072893', amount: '41224.35', unit: 'USDT', time: '2026-01-11 10:13:00', status: 'Đang tiến hành' },
    { id: 'T202601081221181017', amount: '53.80', unit: 'USDT', time: '2026-01-08 12:21:11', status: 'Đang tiến hành' },
    { id: 'T2026010722412621074', amount: '109.37', unit: 'USDT', time: '2026-01-07 22:41:26', status: 'Đang tiến hành' },
    { id: 'T2026010722342899194', amount: '72.24', unit: 'USDT', time: '2026-01-07 22:34:28', status: 'Đang tiến hành' },
    { id: 'T2026010313101700792', amount: '109.04', unit: 'USDT', time: '2026-01-03 13:10:17', status: 'Đang tiến hành' },
    { id: 'T2026010215011283005', amount: '53.43', unit: 'USDT', time: '2026-01-02 15:01:12', status: 'Đang tiến hành' },
  ];

  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col items-center">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">Nhật ký tiền vốn</h1>
        <div className="w-8" />
      </div>

      <div className="w-full p-4 space-y-4">
        {/* Balance Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-blue-50 p-6 flex justify-between items-start">
          <div className="space-y-1">
            <p className="text-sm text-gray-800 font-medium">Số dư tài khoản</p>
            <p className="text-2xl font-bold text-gray-900">{usdtBalance.toFixed(2)}</p>
            <p className="text-xs text-gray-400 font-medium uppercase">USDT</p>
          </div>
          <div className="text-right space-y-1">
            <p className="text-sm text-gray-400 font-medium">≈</p>
            <p className="text-xl font-bold text-gray-900">{vndBalance.toLocaleString('vi-VN')}.00</p>
            <p className="text-xs text-gray-400 font-medium uppercase">VND</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-around border-b border-gray-100 bg-white">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "py-4 px-2 text-sm font-bold transition-all relative",
                activeTab === tab.id ? "text-gray-900" : "text-gray-400"
              )}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-blue-500 rounded-full" />
              )}
            </button>
          ))}
        </div>

        {/* Transaction List */}
        <div className="space-y-3">
          {transactions.map((tx, i) => (
            <div key={tx.id} className="bg-white rounded-xl shadow-sm border border-gray-50 p-4 space-y-3">
              <div className="flex justify-between items-start">
                <span className="text-xs text-gray-300 font-medium">{tx.id}</span>
                <span className="text-xs text-gray-500 font-medium">{tx.time}</span>
              </div>
              <div className="flex justify-between items-end">
                <p className="text-lg font-bold text-gray-900">
                  {tx.amount} <span className="text-sm">{tx.unit}</span>
                </p>
                <p className="text-xs text-gray-800 font-medium">{tx.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AccountDetails;
