import React, { useEffect, useState } from 'react';
import { Search, CheckCircle, XCircle, Eye, FileText, User, RefreshCw } from 'lucide-react';
import { kycApi, type KycRequest } from '../../lib/api';

const getDocumentTypeLabel = (type: KycRequest['documentType']) => {
  const labels = {
    passport: 'Passport',
    id_card: 'National ID',
    drivers_license: "Driver's License",
  };
  return labels[type];
};

const PreviewCard = ({ title, value }: { title: string; value?: string }) => (
  <div className="border border-slate-200 rounded-lg p-4 text-center">
    <p className="text-sm text-slate-500 mb-2">{title}</p>
    {value?.startsWith('data:') ? (
      <img src={value} alt={title} className="h-32 w-full rounded-lg object-cover" />
    ) : (
      <div className="h-32 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500 text-xs px-4">
        {value || 'No document uploaded'}
      </div>
    )}
  </div>
);

const KYCVerification: React.FC = () => {
  const [requests, setRequests] = useState<KycRequest[]>([]);
  const [filter, setFilter] = useState('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<KycRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState('');

  const loadRequests = async () => {
    try {
      setError('');
      const response = await kycApi.list({ status: filter, search: searchTerm });
      setRequests(response.requests);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cannot load KYC requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    void loadRequests();
  }, [filter, searchTerm]);

  const handleReview = async (id: string, status: 'verified' | 'rejected') => {
    try {
      setActionId(id);
      await kycApi.review(id, status, status === 'rejected' ? 'Rejected by admin' : undefined);
      await loadRequests();
      if (selectedRequest?.id === id) {
        const response = await kycApi.list({ status: 'all' });
        setSelectedRequest(response.requests.find((request) => request.id === id) ?? null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Review failed');
    } finally {
      setActionId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">KYC queue</h3>
          <p className="text-sm text-slate-500">Review user identity submissions from the live API.</p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            void loadRequests();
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
          <p className="text-slate-500 text-sm">Total Submitted</p>
          <p className="text-2xl font-bold text-slate-800">{requests.length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <p className="text-slate-500 text-sm">Pending Review</p>
          <p className="text-2xl font-bold text-yellow-600">{requests.filter((request) => request.status === 'pending').length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <p className="text-slate-500 text-sm">Verified</p>
          <p className="text-2xl font-bold text-green-600">{requests.filter((request) => request.status === 'verified').length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <p className="text-slate-500 text-sm">Rejected</p>
          <p className="text-2xl font-bold text-red-600">{requests.filter((request) => request.status === 'rejected').length}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex flex-wrap gap-2">
          {['pending', 'verified', 'rejected', 'all'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filter === status
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search username, email, phone, or document number"
            className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Document Type</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Submitted</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Status</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td className="px-6 py-8 text-center text-slate-500" colSpan={5}>
                    Loading KYC requests...
                  </td>
                </tr>
              ) : requests.map((request) => (
                <tr key={request.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-slate-800">{request.username}</p>
                      <p className="text-sm text-slate-500">{request.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-700">
                      <FileText size={16} />
                      {getDocumentTypeLabel(request.documentType)}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500">{request.submittedAt}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        request.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-700'
                          : request.status === 'verified'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {request.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setSelectedRequest(request)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      {request.status === 'pending' && (
                        <>
                          <button
                            onClick={() => void handleReview(request.id, 'verified')}
                            disabled={actionId === request.id}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                            title="Verify"
                          >
                            <CheckCircle size={18} />
                          </button>
                          <button
                            onClick={() => void handleReview(request.id, 'rejected')}
                            disabled={actionId === request.id}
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
        {!loading && requests.length === 0 && (
          <div className="p-8 text-center text-slate-500">
            No KYC requests found
          </div>
        )}
      </div>

      {selectedRequest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">KYC Verification Details</h3>
              <button onClick={() => setSelectedRequest(null)} className="text-slate-400 hover:text-slate-600">
                <XCircle size={24} />
              </button>
            </div>

            <div className="space-y-6">
              <div className="p-4 bg-slate-50 rounded-lg">
                <h4 className="font-medium text-slate-800 mb-3 flex items-center gap-2">
                  <User size={18} /> User Information
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-slate-500">Username</label>
                    <p className="font-medium">{selectedRequest.username}</p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500">Email</label>
                    <p className="font-medium">{selectedRequest.email}</p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500">Phone</label>
                    <p className="font-medium">{selectedRequest.phone || '--'}</p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500">Submitted</label>
                    <p className="font-medium">{selectedRequest.submittedAt}</p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg">
                <h4 className="font-medium text-slate-800 mb-3 flex items-center gap-2">
                  <FileText size={18} /> Document Information
                </h4>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="text-sm text-slate-500">Document Type</label>
                    <p className="font-medium">{getDocumentTypeLabel(selectedRequest.documentType)}</p>
                  </div>
                  <div>
                    <label className="text-sm text-slate-500">Document Number</label>
                    <p className="font-medium">{selectedRequest.documentNumber}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <PreviewCard title="Document Front" value={selectedRequest.frontImage} />
                  <PreviewCard title="Document Back" value={selectedRequest.backImage} />
                  <div className="md:col-span-2">
                    <PreviewCard title="Selfie With Document" value={selectedRequest.selfieImage} />
                  </div>
                </div>
              </div>
            </div>

            {selectedRequest.status === 'pending' && (
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => void handleReview(selectedRequest.id, 'verified')}
                  className="flex-1 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium flex items-center justify-center gap-2"
                >
                  <CheckCircle size={18} />
                  Verify
                </button>
                <button
                  onClick={() => void handleReview(selectedRequest.id, 'rejected')}
                  className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium flex items-center justify-center gap-2"
                >
                  <XCircle size={18} />
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default KYCVerification;
