import React, { useEffect, useMemo, useState } from 'react';
import {
  Home as HomeIcon,
  BarChart2,
  FileText,
  User,
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ordersApi, type TradeOrder } from '../lib/api';
import { getStoredUser } from '../lib/session';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface OrderListProps {
  onNavigateToHome: () => void;
  onNavigateToTradingHall: () => void;
  onNavigateToProfile: () => void;
  onLogout: () => void;
}

const statusMap: Record<string, string> = {
  pending: 'Đang tiến hành',
  completed: 'Đã hoàn thành',
  cancelled: 'Đã thất bại',
};

const tabs = ['Tất cả', 'Đang tiến hành', 'Đã thất bại', 'Đã hoàn thành'];

const OrderList: React.FC<OrderListProps> = ({
  onNavigateToHome,
  onNavigateToTradingHall,
  onNavigateToProfile,
}) => {
  const [activeTab, setActiveTab] = useState('Tất cả');
  const [orders, setOrders] = useState<TradeOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrders = async () => {
      const currentUser = getStoredUser();
      if (!currentUser) {
        setOrders([]);
        setLoading(false);
        return;
      }

      try {
        const response = await ordersApi.list({ userId: currentUser.id });
        setOrders(response.orders);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Cannot load orders');
      } finally {
        setLoading(false);
      }
    };

    void loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    if (activeTab === 'Tất cả') {
      return orders;
    }

    return orders.filter((order) => statusMap[order.status] === activeTab);
  }, [activeTab, orders]);

  return (
    <div className="min-h-screen bg-[#fffdf9] pb-20 font-sans text-gray-800">
      <div className="bg-white px-4 py-3 border-b border-gray-100 sticky top-0 z-50 text-center">
        <h1 className="text-lg font-bold">Danh sách đơn hàng</h1>
      </div>

      <div className="bg-white flex border-b border-gray-100 overflow-x-auto scrollbar-hide sticky top-[52px] z-40">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'flex-1 min-w-[100px] py-4 text-sm font-bold transition-colors relative',
              activeTab === tab ? 'text-gray-900' : 'text-gray-400',
            )}
          >
            {tab}
            {activeTab === tab && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-blue-600" />
            )}
          </button>
        ))}
      </div>

      <div className="p-2 space-y-3 min-h-[400px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <p className="text-sm">Đang tải dữ liệu...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-red-400">
            <p className="text-sm">{error}</p>
          </div>
        ) : filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-50 space-y-2">
              <div className="text-sm font-medium">
                <span className="text-gray-500">Số đơn hàng: </span>
                <span>{order.id}</span>
              </div>
              <div className="text-sm font-medium">
                <span className="text-gray-500">Tài khoản thương gia: </span>
                <span className="font-bold">{order.username}</span>
              </div>
              <div className="text-sm font-medium">
                <span className="text-gray-500">Loại giao dịch: </span>
                <span>{order.type === 'buy' ? 'Mua' : 'Bán'}</span>
              </div>
              <div className="text-sm font-medium">
                <span className="text-gray-500">Tài sản: </span>
                <span>{order.crypto}</span>
              </div>
              <div className="text-sm font-medium">
                <span className="text-gray-500">Số lượng: </span>
                <span className="text-blue-600 font-bold">{order.amount.toLocaleString()} {order.crypto}</span>
              </div>
              <div className="text-sm font-medium">
                <span className="text-gray-500">Đơn giá: </span>
                <span>{order.price.toLocaleString()} USDT</span>
              </div>
              <div className="text-sm font-medium">
                <span className="text-gray-500">Tổng giá trị: </span>
                <span>{order.total.toLocaleString()} USDT</span>
              </div>
              <div className="text-sm font-medium flex justify-between">
                <div>
                  <span className="text-gray-500">Trạng thái: </span>
                  <span
                    className={cn(
                      'font-bold',
                      order.status === 'pending' && 'text-orange-500',
                      order.status === 'completed' && 'text-green-500',
                      order.status === 'cancelled' && 'text-red-500',
                    )}
                  >
                    {statusMap[order.status]}
                  </span>
                </div>
              </div>
              <div className="text-sm font-medium">
                <span className="text-gray-500">Thời gian ghép đôi: </span>
                <span>{order.createdAt}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <p className="text-sm">Không có dữ liệu</p>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex items-center justify-around py-2 z-40">
        <NavItem icon={HomeIcon} label="Trang chủ" onClick={onNavigateToHome} />
        <NavItem icon={BarChart2} label="Sảnh" onClick={onNavigateToTradingHall} />
        <NavItem icon={FileText} label="Đơn hàng" active />
        <NavItem icon={User} label="Cá nhân" onClick={onNavigateToProfile} />
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

const NavItem = ({
  icon: Icon,
  label,
  active = false,
  onClick,
}: {
  icon: React.ComponentType<{ size?: string | number }>;
  label: string;
  active?: boolean;
  onClick?: () => void;
}) => (
  <button onClick={onClick} className="flex flex-col items-center gap-1 group">
    <div
      className={cn(
        'p-1 rounded-lg transition-colors',
        active ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-600',
      )}
    >
      <Icon size={24} />
    </div>
    <span
      className={cn(
        'text-[10px] font-medium transition-colors',
        active ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-600',
      )}
    >
      {label}
    </span>
  </button>
);

export default OrderList;
