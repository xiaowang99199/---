import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface InterestProfileProps {
  onBack: () => void;
}

const InterestProfile: React.FC<InterestProfileProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col items-center">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">Hồ sơ lãi suất</h1>
        <div className="w-8" />
      </div>

      {/* Main Content (Empty state as per the provided image) */}
      <div className="flex-1 w-full bg-[#fffdf6]">
        {/* The image shows an empty area, potentially for future content like interest history or settings. */}
      </div>
    </div>
  );
};

export default InterestProfile;
