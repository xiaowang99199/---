import React, { useEffect, useMemo, useState } from 'react';
import { Search, Eye, CheckCircle, XCircle, Clock, TrendingUp, RefreshCw } from 'lucide-react';
import { walletApi, type WalletTransaction } from '../../lib/api';

const getStatusBadge = (status: WalletTransaction['status']) => {
  const styles = {
    pending: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

const FinancialManagement: React.FC = () => {
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'deposit' | 'withdraw'>('all');
  const [selectedTx, setSelectedTx] = useState<WalletTransaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState('');

  const loadTransactions = async () => {
    try {
      setError('');
      const response = await walletApi.list({
        type: activeTab,
        status: filterStatus,
        search: searchTerm,
      });
      setTransactions(response.transactions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cannot load transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    void loadTransactions();
  }, [activeTab, filterStatus, searchTerm]);

  const handleStatusUpdate = async (id: string, status: WalletTransaction['status']) => {
    try {
      setActionId(id);
      await walletApi.updateStatus(id, status);
      await loadTransactions();
      if (selectedTx?.id === id) {
        const response = await walletApi.list();
        setSelectedTx(response.transactions.find((transaction) => transaction.id === id) ?? null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setActionId('');
    }
  };

  const stats = useMemo(() => ({
    deposits: transactions.filter((transaction) => transaction.type === 'deposit').reduce((sum, transaction) => sum + transaction.amount, 0),
    withdrawals: transactions.filter((transaction) => transaction.type === 'withdraw').reduce((sum, transaction) => sum + transaction.amount, 0),
    pending: transactions.filter((transaction) => transaction.status === 'pending').length,
    completed: transactions.filter((transaction) => transaction.status === 'completed').length,
  }), [transactions]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">Financial transactions</h3>
          <p className="text-sm text-slate-500">Approve or reject deposit and withdrawal requests.</p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            void loadTransactions();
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
              <p className="text-slate-500 text-sm">Deposits</p>
              <p className="text-xl font-bold text-slate-800">{stats.deposits.toLocaleString()} USDT</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 rounded-lg text-red-600">
              <TrendingUp size={24} className="rotate-180" />
            </div>
            <div>
              <p className="text-slate-500 text-sm">Withdrawals</p>
              <p className="text-xl font-bold text-slate-800">{stats.withdrawals.toLocaleString()} USDT</p>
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
            {(['all', 'deposit', 'withdraw'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setActiveTab(type)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  activeTab === type
                    ? type === 'deposit'
                      ? 'bg-green-500 text-white'
                      : type === 'withdraw'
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
              value={filterStatus}
              onChange={(event) => setFilterStatus(event.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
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
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Transaction ID</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Payment</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Created</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td className="px-6 py-8 text-center text-slate-500" colSpan={8}>
                    Loading transactions...
                  </td>
                </tr>
              ) : transactions.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-slate-500 font-mono text-sm">{transaction.id}</td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-slate-800">{transaction.username}</p>
                      <p className="text-sm text-slate-500">{transaction.userId}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      transaction.type === 'deposit' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {transaction.type === 'deposit' ? 'Deposit' : 'Withdraw'}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-800">{transaction.amount.toLocaleString()} {transaction.currency}</td>
                  <td className="px-6 py-4 text-slate-600">{transaction.paymentMethod}</td>
                  <td className="px-6 py-4 text-slate-500">{transaction.createdAt}</td>
                  <td className="px-6 py-4">{getStatusBadge(transaction.status)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedTx(transaction)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      {transaction.status === 'pending' && (
                        <>
                          <button
                            onClick={() => void handleStatusUpdate(transaction.id, 'completed')}
                            disabled={actionId === transaction.id}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                            title="Approve"
                          >
                            <CheckCircle size={18} />
                          </button>
                          <button
                            onClick={() => void handleStatusUpdate(transaction.id, 'rejected')}
                            disabled={actionId === transaction.id}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                            title="Reject"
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
        {!loading && transactions.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            No transactions found
          </div>
        )}
      </div>

      {selectedTx && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Transaction Details</h3>
              <button onClick={() => setSelectedTx(null)} className="text-slate-400 hover:text-slate-600">
                <XCircle size={24} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-500">Transaction ID</label>
                <p className="font-medium">{selectedTx.id}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">User</label>
                <p className="font-medium">{selectedTx.username}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Type</label>
                <p className="font-medium capitalize">{selectedTx.type}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Status</label>
                <div className="mt-1">{getStatusBadge(selectedTx.status)}</div>
              </div>
              <div>
                <label className="text-sm text-slate-500">Amount</label>
                <p className="font-medium">{selectedTx.amount.toLocaleString()} {selectedTx.currency}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Payment Method</label>
                <p className="font-medium">{selectedTx.paymentMethod}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Bank Name</label>
                <p className="font-medium">{selectedTx.bankName || '--'}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Account Number</label>
                <p className="font-medium">{selectedTx.accountNumber || '--'}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Created At</label>
                <p className="font-medium">{selectedTx.createdAt}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Completed At</label>
                <p className="font-medium">{selectedTx.completedAt || '--'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinancialManagement;
