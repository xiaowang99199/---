import React from 'react';
import { User, LogOut, ShieldCheck, Settings, BarChart3, Bell } from 'lucide-react';

interface DashboardProps {
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navbar */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <ShieldCheck className="text-white" size={24} />
          </div>
          <span className="text-xl font-bold text-gray-900">Apex Admin</span>
        </div>
        
        <div className="flex items-center gap-6">
          <button className="text-gray-500 hover:text-gray-700 relative">
            <Bell size={20} />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </button>
          <div className="flex items-center gap-3 border-l pl-6">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="text-blue-600" size={18} />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-gray-900">Administrator</span>
              <span className="text-xs text-green-500 font-medium">Online</span>
            </div>
            <button 
              onClick={onLogout}
              className="ml-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Chào mừng trở lại, Admin!</h1>
          <p className="text-gray-500 mt-1">Đây là trang quản lý của bạn cho sàn giao dịch Apex.</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { label: 'Tổng người dùng', value: '1,284', icon: User, color: 'blue' },
            { label: 'Khối lượng giao dịch', value: '$42.5k', icon: BarChart3, color: 'green' },
            { label: 'Cài đặt hệ thống', value: 'Active', icon: Settings, color: 'purple' },
          ].map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl bg-${stat.color}-50 text-${stat.color}-600`}>
                  <stat.icon size={24} />
                </div>
                <span className="text-green-500 text-sm font-medium">+12.5%</span>
              </div>
              <p className="text-gray-500 text-sm font-medium uppercase tracking-wider">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Placeholder for table/content */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-900">Hoạt động gần đây</h2>
            <button className="text-blue-600 text-sm font-medium hover:underline">Xem tất cả</button>
          </div>
          <div className="flex flex-col items-center justify-center py-12 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl">
            <BarChart3 size={48} className="mb-4 opacity-20" />
            <p>Dữ liệu đang được cập nhật...</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
