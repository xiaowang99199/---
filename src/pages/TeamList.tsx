import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface TeamListProps {
  onBack: () => void;
  onNavigateToInvite: () => void;
}

const TeamList: React.FC<TeamListProps> = ({ onBack, onNavigateToInvite }) => {
  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col items-center">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">Danh sách nhóm</h1>
        <button 
          onClick={onNavigateToInvite}
          className="bg-blue-500 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-sm active:scale-95 transition-transform"
        >
          Mời bạn bè
        </button>
      </div>

      <div className="w-full p-4 space-y-6">
        {/* Team Stats Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-8 flex flex-col items-center justify-center space-y-4">
          <div className="text-center space-y-1">
            <p className="text-sm text-gray-400 font-medium">Quy mô nhóm</p>
            <p className="text-4xl font-bold text-gray-900">0</p>
          </div>
          <p className="text-sm text-gray-400 font-medium">Mời thêm trong tháng</p>
        </div>

        {/* Empty State and Invite Button Area */}
        <div className="space-y-4">
          <p className="text-sm text-gray-800 font-medium px-2">Không có dữ liệu</p>
          <button 
            onClick={onNavigateToInvite}
            className="w-full py-3.5 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-full shadow-lg shadow-blue-200 active:scale-[0.99] transition-all text-lg"
          >
            Mời bạn bè
          </button>
        </div>
      </div>
    </div>
  );
};

export default TeamList;
