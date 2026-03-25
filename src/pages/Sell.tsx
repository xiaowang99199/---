import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface SellProps {
  onBack: () => void;
}

const Sell: React.FC<SellProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col items-center">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">Tôi muốn bán</h1>
        <div className="w-8" /> {/* Spacer */}
      </div>

      <div className="w-full p-4 space-y-4">
        {/* User Info Header */}
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Along" alt="avatar" className="w-full h-full object-cover" />
          </div>
          <span className="text-gray-800 font-medium">Along2678@gmail.com</span>
        </div>

        {/* Account Details Card */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-50 space-y-2">
          <p className="text-gray-800 font-medium">Họ và tên :trt</p>
          <p className="text-gray-800 font-medium text-sm">USDT Số dư tài khoản: <span className="text-gray-600 font-bold">2273692.33</span></p>
          <p className="text-gray-800 font-medium">Số tài khoản :rfr</p>
        </div>

        {/* Price Info Card */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-blue-100 flex justify-between items-center">
          <div className="space-y-1">
            <p className="text-2xl font-bold text-gray-800">25090.00</p>
            <p className="text-sm text-gray-500">Giá vào (USDT)</p>
            <p className="text-xs text-gray-400">USDT</p>
          </div>
          <div className="space-y-1 text-right">
            <p className="text-2xl font-bold text-gray-800">25090.00</p>
            <p className="text-sm text-gray-500">Giá ưu đãi nhất</p>
            <p className="text-xs text-gray-400">USDT</p>
          </div>
        </div>

        {/* Input Card */}
        <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
          {/* Sell Price Input */}
          <div className="p-4 border-b border-gray-50">
            <p className="text-gray-800 font-bold mb-4">Giá bán ra</p>
            <div className="flex items-center gap-2">
              <input 
                type="text" 
                placeholder="Vui lòng nhập giá tiền" 
                className="flex-1 bg-transparent focus:outline-none text-gray-800 placeholder-gray-300"
              />
              <button className="px-6 py-2 bg-blue-500 text-white text-sm font-medium rounded-full shadow-md shadow-blue-100 active:scale-95 transition-transform">
                Giá ưu đãi
              </button>
            </div>
          </div>

          {/* Amount Input */}
          <div className="p-4">
            <p className="text-gray-800 font-bold mb-4">Số tiền</p>
            <div className="flex items-center gap-2">
              <input 
                type="text" 
                placeholder="Vui lòng nhập số lượng" 
                className="flex-1 bg-transparent focus:outline-none text-gray-800 placeholder-gray-300"
              />
              <button className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg active:scale-95 transition-transform">
                Toàn bộ
              </button>
            </div>
          </div>
        </div>

        {/* Confirm Button */}
        <div className="pt-4">
          <button className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-full shadow-lg shadow-blue-200 active:scale-[0.99] transition-all text-lg">
            Xác nhận bán ra
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sell;
