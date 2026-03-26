import React, { useEffect, useState } from 'react';
import { Search, Eye, Ban, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { usersApi, type AppUser } from '../../lib/api';
const vipOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

const getStatusBadge = (status: AppUser['status']) => {
  const styles = {
    active: 'bg-green-100 text-green-700',
    banned: 'bg-red-100 text-red-700',
    pending: 'bg-yellow-100 text-yellow-700',
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

const getKycBadge = (kyc: AppUser['kyc']) => {
  const styles = {
    none: 'bg-slate-100 text-slate-600',
    pending: 'bg-yellow-100 text-yellow-700',
    verified: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };
  const labels = {
    none: 'Not Submitted',
    pending: 'Pending',
    verified: 'Verified',
    rejected: 'Rejected',
  };

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[kyc]}`}>
      {labels[kyc]}
    </span>
  );
};
const getVipBadge = (vipLevel: AppUser['vipLevel']) => (
  <span className="px-2 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-700 border border-orange-200">
    LV{vipLevel}
  </span>
);

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterKyc, setFilterKyc] = useState('all');
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionUserId, setActionUserId] = useState('');
  const [vipLevelDraft, setVipLevelDraft] = useState<AppUser['vipLevel']>(1);

  const loadUsers = async () => {
    try {
      setError('');
      const response = await usersApi.list({
        search: searchTerm,
        status: filterStatus,
        kyc: filterKyc,
        limit: 200,
      });
      setUsers(response.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cannot load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    void loadUsers();
  }, [searchTerm, filterStatus, filterKyc]);

  const handleToggleBan = async (userId: string) => {
    try {
      setActionUserId(userId);
      await usersApi.toggleBan(userId);
      await loadUsers();
      if (selectedUser?.id === userId) {
        const response = await usersApi.getById(userId);
        setSelectedUser(response.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    } finally {
      setActionUserId('');
    }
  };
  const handleOpenUser = (user: AppUser) => {
    setSelectedUser(user);
    setVipLevelDraft(user.vipLevel);
  };

  const handleUpdateVipLevel = async () => {
    if (!selectedUser) {
      return;
    }

    try {
      setActionUserId(selectedUser.id);
      const response = await usersApi.updateVipLevel(selectedUser.id, vipLevelDraft);
      setSelectedUser(response.user);
      setUsers((current) => current.map((user) => (user.id === response.user.id ? response.user : user)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'VIP update failed');
    } finally {
      setActionUserId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">Live user management</h3>
          <p className="text-sm text-slate-500">Results are filtered directly from the API.</p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            void loadUsers();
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
          <p className="text-slate-500 text-sm">Loaded Users</p>
          <p className="text-2xl font-bold text-slate-800">{users.length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <p className="text-slate-500 text-sm">Active Users</p>
          <p className="text-2xl font-bold text-green-600">{users.filter((user) => user.status === 'active').length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <p className="text-slate-500 text-sm">KYC Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{users.filter((user) => user.kyc === 'pending').length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <p className="text-slate-500 text-sm">Banned Users</p>
          <p className="text-2xl font-bold text-red-600">{users.filter((user) => user.status === 'banned').length}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              <input
                type="text"
                placeholder="Search by username, email, or phone..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <select
            value={filterStatus}
            onChange={(event) => setFilterStatus(event.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="banned">Banned</option>
            <option value="pending">Pending</option>
          </select>
          <select
            value={filterKyc}
            onChange={(event) => setFilterKyc(event.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All KYC</option>
            <option value="verified">Verified</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
            <option value="none">Not Submitted</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">KYC</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">VIP</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Balance</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Created</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Last Login</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td className="px-6 py-8 text-center text-slate-500" colSpan={8}>
                    Loading users...
                  </td>
                </tr>
              ) : users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-slate-800">{user.username}</p>
                      <p className="text-sm text-slate-500">{user.email}</p>
                      <p className="text-sm text-slate-500">{user.phone || '--'}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">{getStatusBadge(user.status)}</td>
                  <td className="px-6 py-4">{getKycBadge(user.kyc)}</td>
                  <td className="px-6 py-4">{getVipBadge(user.vipLevel)}</td>
                  <td className="px-6 py-4 text-slate-800">{user.balance.toLocaleString()} USDT</td>
                  <td className="px-6 py-4 text-slate-500">{user.createdAt}</td>
                  <td className="px-6 py-4 text-slate-500">{user.lastLogin}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenUser(user)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => void handleToggleBan(user.id)}
                        disabled={actionUserId === user.id}
                        className={`p-2 rounded-lg ${
                          user.status === 'banned'
                            ? 'text-green-600 hover:bg-green-50'
                            : 'text-red-600 hover:bg-red-50'
                        }`}
                        title={user.status === 'banned' ? 'Unban User' : 'Ban User'}
                      >
                        {user.status === 'banned' ? <CheckCircle size={18} /> : <Ban size={18} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && users.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            No users found matching your criteria
          </div>
        )}
      </div>

      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">User Details</h3>
              <button onClick={() => setSelectedUser(null)} className="text-slate-400 hover:text-slate-600">
                <XCircle size={24} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-500">Username</label>
                <p className="font-medium">{selectedUser.username}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">User ID</label>
                <p className="font-medium">{selectedUser.id}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Email</label>
                <p className="font-medium">{selectedUser.email}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Phone</label>
                <p className="font-medium">{selectedUser.phone || '--'}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Status</label>
                <div className="mt-1">{getStatusBadge(selectedUser.status)}</div>
              </div>
              <div>
                <label className="text-sm text-slate-500">KYC Status</label>
                <div className="mt-1">{getKycBadge(selectedUser.kyc)}</div>
              </div>
              <div>
                <label className="text-sm text-slate-500">VIP Level</label>
                <div className="mt-1">{getVipBadge(selectedUser.vipLevel)}</div>
              </div>
              <div>
                <label className="text-sm text-slate-500">Balance</label>
                <p className="font-medium">{selectedUser.balance.toLocaleString()} USDT</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Created At</label>
                <p className="font-medium">{selectedUser.createdAt}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Last Login</label>
                <p className="font-medium">{selectedUser.lastLogin}</p>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <label className="mb-2 block text-sm font-medium text-slate-700">Admin VIP control</label>
              <div className="flex items-center gap-3">
                <select
                  value={vipLevelDraft}
                  onChange={(event) => setVipLevelDraft(Number(event.target.value) as AppUser['vipLevel'])}
                  className="rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {vipOptions.map((level) => (
                    <option key={level} value={level}>
                      LV{level}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => void handleUpdateVipLevel()}
                  disabled={actionUserId === selectedUser.id}
                  className="rounded-lg bg-blue-500 px-4 py-2 text-white disabled:opacity-60"
                >
                  {actionUserId === selectedUser.id ? 'Saving...' : 'Save VIP'}
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-500">Only admin backend can change user VIP level from LV1 to LV9.</p>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => void handleToggleBan(selectedUser.id)}
                className={`flex-1 py-2 rounded-lg ${
                  selectedUser.status === 'banned'
                    ? 'bg-green-500 text-white'
                    : 'bg-red-500 text-white'
                }`}
              >
                {selectedUser.status === 'banned' ? 'Unban User' : 'Ban User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
