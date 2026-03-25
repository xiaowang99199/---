import React, { useEffect, useState } from 'react';
import { Users, DollarSign, ShoppingCart, Activity, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import { adminApi, type DashboardResponse } from '../../lib/api';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon }) => (
  <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
    <div className="flex items-center justify-between mb-4">
      <div className="p-3 bg-blue-50 rounded-lg text-blue-600">{icon}</div>
    </div>
    <p className="text-slate-500 text-sm">{title}</p>
    <p className="text-2xl font-bold text-slate-800">{value}</p>
  </div>
);

const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    try {
      setError('');
      const response = await adminApi.getDashboard();
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cannot load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
  }, []);

  if (loading) {
    return <div className="rounded-xl bg-white p-6 text-slate-500 shadow-sm border border-slate-200">Loading dashboard...</div>;
  }

  if (!data) {
    return (
      <div className="rounded-xl bg-white p-6 shadow-sm border border-slate-200 space-y-4">
        <p className="text-red-500">{error || 'Dashboard data is unavailable'}</p>
        <button
          onClick={() => void loadDashboard()}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-white"
        >
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">Real-time overview</h3>
          <p className="text-sm text-slate-500">Updated at {data.overview.updatedAt}</p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            void loadDashboard();
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-slate-600"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-500">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={data.stats.totalUsers.toLocaleString()} icon={<Users size={24} />} />
        <StatCard title="Total Revenue" value={`${data.stats.totalRevenue.toLocaleString()} USDT`} icon={<DollarSign size={24} />} />
        <StatCard title="Total Orders" value={data.stats.totalOrders.toLocaleString()} icon={<ShoppingCart size={24} />} />
        <StatCard title="Active Sessions" value={data.stats.activeSessions.toLocaleString()} icon={<Activity size={24} />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {data.recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-center gap-4 p-3 hover:bg-slate-50 rounded-lg">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                  <Activity size={18} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-800">{activity.action}</p>
                  <p className="text-sm text-slate-500">{activity.user} · {activity.time}</p>
                </div>
                {activity.amount && <span className="text-green-600 font-medium">{activity.amount}</span>}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Pending Tasks</h3>
          <div className="space-y-4">
            {data.pendingTasks.map((task) => (
              <div key={task.id} className="flex items-center gap-4 p-4 bg-yellow-50 rounded-lg border border-yellow-100">
                <div className="p-2 bg-yellow-100 rounded-lg text-yellow-600">
                  <AlertCircle size={20} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-800">{task.task}</p>
                </div>
                <span className="text-2xl font-bold text-yellow-600">{task.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold mb-2">Platform Overview</h3>
            <p className="text-blue-100">Aggregated data from the live in-memory API</p>
          </div>
          <TrendingUp size={48} className="text-blue-200" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div>
            <p className="text-blue-200 text-sm">Deposits</p>
            <p className="text-2xl font-bold">{data.overview.depositVolume.toLocaleString()} USDT</p>
          </div>
          <div>
            <p className="text-blue-200 text-sm">Withdrawals</p>
            <p className="text-2xl font-bold">{data.overview.withdrawalVolume.toLocaleString()} USDT</p>
          </div>
          <div>
            <p className="text-blue-200 text-sm">Order Volume</p>
            <p className="text-2xl font-bold">{data.overview.orderVolume.toLocaleString()} USDT</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
