import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface MyAssetsProps {
  onBack: () => void;
}

const MyAssets: React.FC<MyAssetsProps> = ({ onBack }) => {
  const assetDetails = [
    { label: 'Số tiền đã nạp', value: '0.00 USDT' },
    { label: 'Số tiền đã bán ra', value: '0.00 USDT' },
    { label: 'Lợi nhuận đã nhận được', value: '0.00 USDT' },
  ];

  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col items-center">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">Tài sản của tôi</h1>
        <div className="w-8" /> {/* Spacer */}
      </div>

      <div className="w-full p-4 space-y-6">
        {/* Balance Card */}
        <div className="bg-white rounded-xl shadow-sm border border-blue-100 p-6 flex flex-col items-center justify-center space-y-1">
          <p className="text-sm text-gray-500 font-medium">Số dư tài khoản:</p>
          <p className="text-xl font-bold text-gray-900">2273692.33 (USDT)</p>
        </div>

        {/* Deposit Button */}
        <button className="w-full py-3.5 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-full shadow-lg shadow-blue-200 active:scale-[0.99] transition-all text-lg">
          Nạp tiền
        </button>

        {/* Asset Details List */}
        <div className="pt-4 space-y-4 px-2">
          {assetDetails.map((detail, i) => (
            <div key={i} className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-700">{detail.label}</span>
              <span className="text-sm font-bold text-gray-900">{detail.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MyAssets;
