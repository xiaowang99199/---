import React, { useState } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface InterestWalletProps {
  onBack: () => void;
}

const InterestWallet: React.FC<InterestWalletProps> = ({ onBack }) => {
  const [selectedPlan, setSelectedPlan] = useState(0);
  const [amount, setAmount] = useState('0');

  const plans = [
    { id: 0, label: '30 Ngày,3.50% Lãi suất', activeColor: 'bg-[#fbb016]' },
    { id: 1, label: '30 Ngày,4.00% Lãi suất', activeColor: 'bg-[#b8b8b8]' },
    { id: 2, label: '30 Ngày,4.60% Lãi suất', activeColor: 'bg-[#b8b8b8]' },
    { id: 3, label: '30 Ngày,5.80% Lãi suất', activeColor: 'bg-[#b8b8b8]' },
    { id: 4, label: '30 Ngày,7.00% Lãi suất', activeColor: 'bg-[#b8b8b8]' },
  ];

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col">
      {/* Header */}
      <div className="w-full py-4 text-center sticky top-0 bg-white z-10">
        <h1 className="text-xl font-medium text-gray-800">Ví lãi suất</h1>
      </div>

      <div className="flex-1 px-8 pt-6 space-y-4">
        {/* Plans */}
        <div className="space-y-4">
          {plans.map((plan) => (
            <button
              key={plan.id}
              onClick={() => setSelectedPlan(plan.id)}
              className={cn(
                "w-full py-5 rounded-full text-white font-medium text-lg shadow-lg transition-all active:scale-[0.98]",
                selectedPlan === plan.id ? plan.activeColor : "bg-[#b8b8b8]"
              )}
            >
              {plan.label}
            </button>
          ))}
        </div>

        {/* Input area */}
        <div className="pt-8">
          <div className="w-full bg-[#1e7ce2] rounded-2xl py-4 px-6 shadow-md">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-transparent text-white text-xl font-medium focus:outline-none placeholder:text-blue-200/50"
            />
          </div>
        </div>
      </div>

      {/* Footer Buttons */}
      <div className="p-8 flex gap-4 bg-white border-t border-gray-50">
        <button 
          onClick={onBack}
          className="flex-1 py-4 bg-gradient-to-r from-[#1e7ce2] to-[#4facfe] text-white font-bold rounded-full shadow-xl active:scale-95 transition-transform text-lg"
        >
          Hủy bỏ
        </button>
        <button 
          className="flex-1 py-4 bg-gradient-to-r from-[#1e7ce2] to-[#4facfe] text-white font-bold rounded-full shadow-xl active:scale-95 transition-transform text-lg"
        >
          Xác nhận
        </button>
      </div>
    </div>
  );
};

export default InterestWallet;
