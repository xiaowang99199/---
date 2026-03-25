import React, { useEffect, useMemo, useState } from 'react';
import { Search, Eye, RefreshCw, TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react';
import { ordersApi, type TradeOrder } from '../../lib/api';

const getStatusBadge = (status: TradeOrder['status']) => {
  const styles = {
    pending: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

const OrderManagement: React.FC = () => {
  const [orders, setOrders] = useState<TradeOrder[]>([]);
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCoin, setFilterCoin] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<TradeOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState('');

  const loadOrders = async () => {
    try {
      setError('');
      const response = await ordersApi.list({
        type: filterType,
        status: filterStatus,
        coin: filterCoin,
        search: searchTerm,
      });
      setOrders(response.orders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cannot load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    void loadOrders();
  }, [filterType, filterStatus, filterCoin, searchTerm]);

  const handleStatusUpdate = async (id: string, status: TradeOrder['status']) => {
    try {
      setActionId(id);
      await ordersApi.updateStatus(id, status);
      await loadOrders();
      if (selectedOrder?.id === id) {
        const response = await ordersApi.list();
        setSelectedOrder(response.orders.find((order) => order.id === id) ?? null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setActionId('');
    }
  };

  const stats = useMemo(() => ({
    totalBuy: orders.filter((order) => order.type === 'buy').reduce((sum, order) => sum + order.total, 0),
    totalSell: orders.filter((order) => order.type === 'sell').reduce((sum, order) => sum + order.total, 0),
    pending: orders.filter((order) => order.status === 'pending').length,
    completed: orders.filter((order) => order.status === 'completed').length,
  }), [orders]);

  const coins = useMemo(() => ['all', ...new Set(orders.map((order) => order.crypto))], [orders]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">Order management</h3>
          <p className="text-sm text-slate-500">Track and process orders created from the front-end trading hall.</p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            void loadOrders();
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

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg text-green-600">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-slate-500 text-sm">Buy Orders</p>
              <p className="text-xl font-bold text-slate-800">{stats.totalBuy.toLocaleString()} USDT</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 rounded-lg text-red-600">
              <TrendingUp size={24} className="rotate-180" />
            </div>
            <div>
              <p className="text-slate-500 text-sm">Sell Orders</p>
              <p className="text-xl font-bold text-slate-800">{stats.totalSell.toLocaleString()} USDT</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-slate-500 text-sm">Pending</p>
              <p className="text-xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-lg text-purple-600">
              <CheckCircle size={24} />
            </div>
            <div>
              <p className="text-slate-500 text-sm">Completed</p>
              <p className="text-xl font-bold text-green-600">{stats.completed}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-2">
            {['all', 'buy', 'sell'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  filterType === type
                    ? type === 'buy'
                      ? 'bg-green-500 text-white'
                      : type === 'sell'
                        ? 'bg-red-500 text-white'
                        : 'bg-blue-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {type === 'all' ? 'All' : type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <select
              value={filterCoin}
              onChange={(event) => setFilterCoin(event.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {coins.map((coin) => (
                <option key={coin} value={coin}>
                  {coin === 'all' ? 'All Coins' : coin}
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(event) => setFilterStatus(event.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Order ID</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Coin</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Price</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Total</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Date</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td className="px-6 py-8 text-center text-slate-500" colSpan={10}>
                    Loading orders...
                  </td>
                </tr>
              ) : orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-slate-500 font-mono text-sm">{order.id}</td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-slate-800">{order.username}</p>
                      <p className="text-sm text-slate-500">{order.userId}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      order.type === 'buy' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {order.type.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-800">{order.crypto}</td>
                  <td className="px-6 py-4 text-slate-600">{order.amount}</td>
                  <td className="px-6 py-4 text-slate-600">{order.price.toLocaleString()} USDT</td>
                  <td className="px-6 py-4 font-semibold text-slate-800">{order.total.toLocaleString()} USDT</td>
                  <td className="px-6 py-4">{getStatusBadge(order.status)}</td>
                  <td className="px-6 py-4 text-slate-500">{order.createdAt}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      {order.status === 'pending' && (
                        <>
                          <button
                            onClick={() => void handleStatusUpdate(order.id, 'completed')}
                            disabled={actionId === order.id}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                            title="Complete"
                          >
                            <CheckCircle size={18} />
                          </button>
                          <button
                            onClick={() => void handleStatusUpdate(order.id, 'cancelled')}
                            disabled={actionId === order.id}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                            title="Cancel"
                          >
                            <XCircle size={18} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && orders.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            No orders found
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Order Details</h3>
              <button onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-slate-600">
                <XCircle size={24} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-500">Order ID</label>
                <p className="font-medium">{selectedOrder.id}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">User</label>
                <p className="font-medium">{selectedOrder.username}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Type</label>
                <p className="font-medium capitalize">{selectedOrder.type}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Status</label>
                <div className="mt-1">{getStatusBadge(selectedOrder.status)}</div>
              </div>
              <div>
                <label className="text-sm text-slate-500">Coin</label>
                <p className="font-medium">{selectedOrder.crypto}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Amount</label>
                <p className="font-medium">{selectedOrder.amount}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Price</label>
                <p className="font-medium">{selectedOrder.price.toLocaleString()} USDT</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Total</label>
                <p className="font-medium">{selectedOrder.total.toLocaleString()} USDT</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Created At</label>
                <p className="font-medium">{selectedOrder.createdAt}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement;
