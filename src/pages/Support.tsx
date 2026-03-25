import React from 'react';
import { ChevronLeft, Headset } from 'lucide-react';

interface SupportProps {
  onBack: () => void;
}

const Support: React.FC<SupportProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col items-center">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">Liên hệ chăm sóc khách hàng</h1>
        <div className="w-8" /> {/* Spacer */}
      </div>

      <div className="w-full p-4 mt-2">
        {/* Support Item Card */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-4 cursor-pointer hover:bg-gray-50 active:scale-[0.98] transition-all">
          <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-purple-600 rounded-full flex items-center justify-center text-white">
            <Headset size={28} />
          </div>
          <span className="text-gray-800 font-medium text-lg">chăm sóc khách hàng 2</span>
        </div>
      </div>
    </div>
  );
};

export default Support;
