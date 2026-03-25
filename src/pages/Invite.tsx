import React from 'react';
import { ChevronLeft, QrCode, Copy } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface InviteProps {
  onBack: () => void;
}

const Invite: React.FC<InviteProps> = ({ onBack }) => {
  const inviteId = "3996125";

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteId);
    alert('ID giới thiệu đã được sao chép!');
  };

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col items-center">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">Mời đăng ký</h1>
        <div className="w-8" /> {/* Spacer */}
      </div>

      <div className="w-full max-w-lg p-6 flex flex-col items-center">
        {/* Top Illustration Placeholder */}
        <div className="w-full aspect-[4/3] flex items-center justify-center mb-8">
          <div className="relative w-full h-full flex items-center justify-center">
             {/* Simple decorative elements to mimic the illustration */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-yellow-100/30 rounded-full blur-3xl" />
             <div className="relative z-10 flex flex-col items-center gap-4">
                <div className="w-48 h-48 bg-white rounded-full shadow-lg flex items-center justify-center overflow-hidden border-8 border-yellow-50">
                   <div className="flex flex-col items-center gap-2">
                      <span className="text-5xl">🤝</span>
                      <span className="text-3xl">👨‍👩‍👧‍👦</span>
                   </div>
                </div>
                <div className="absolute -top-4 -right-4 text-4xl animate-bounce">✨</div>
                <div className="absolute top-1/2 -left-8 text-4xl">💰</div>
             </div>
          </div>
        </div>

        {/* Invite Card */}
        <div className="w-full bg-[#3b4b8c] rounded-[40px] p-8 relative overflow-hidden shadow-2xl">
          {/* Top banner label */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 py-3 bg-gradient-to-r from-blue-400/30 via-blue-400/50 to-blue-400/30 rounded-b-[24px] flex justify-center border-x border-b border-blue-300/20 shadow-inner">
             <span className="text-white/90 text-sm font-medium">ID giới thiệu của tôi</span>
          </div>

          <div className="mt-12 flex flex-col items-center gap-6">
            {/* ID Number */}
            <h2 className="text-white text-4xl font-bold tracking-wider">{inviteId}</h2>

            {/* QR Code Placeholder */}
            <div className="w-48 h-48 bg-white rounded-2xl p-4 shadow-lg flex items-center justify-center relative">
              <QrCode size={140} className="text-[#3b4b8c]" />
              {/* Optional: Add a logo in the center of QR code */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-md flex items-center justify-center border-2 border-[#3b4b8c]">
                 <div className="w-4 h-4 bg-blue-500 rounded-sm" />
              </div>
            </div>

            {/* Hint text */}
            <p className="text-white/60 text-xs text-center max-w-[200px] leading-relaxed">
               Sao chép ID giới thiệu,giới thiệu nhiều bạn bè tham gia
            </p>

            {/* Copy Button */}
            <button 
              onClick={handleCopy}
              className="w-full py-4 bg-blue-400 hover:bg-blue-500 text-white font-bold rounded-full transition-all shadow-lg shadow-blue-400/20 active:scale-95 text-lg"
            >
              Sao chép
            </button>
          </div>

          {/* Side notches to match image style */}
          <div className="absolute top-1/2 -left-4 w-8 h-8 bg-white rounded-full -translate-y-1/2" />
          <div className="absolute top-1/2 -right-4 w-8 h-8 bg-white rounded-full -translate-y-1/2" />
        </div>
      </div>
    </div>
  );
};

export default Invite;
