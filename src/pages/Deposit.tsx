import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Camera, ClipboardList, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { walletApi, type DepositNetworkConfig } from '../lib/api';
import { getStoredUser } from '../lib/session';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DepositProps {
  onBack: () => void;
}

const Deposit: React.FC<DepositProps> = ({ onBack }) => {
  const { t } = useLanguage();
  const [amount, setAmount] = useState('0');
  const [networks, setNetworks] = useState<DepositNetworkConfig[]>([]);
  const [selectedNetwork, setSelectedNetwork] = useState<DepositNetworkConfig | null>(null);
  const [isPickerOpen, setIsNetworkPickerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [configLoading, setConfigLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDepositConfig = async () => {
      try {
        const response = await walletApi.getDepositNetworks();
        setNetworks(response.networks);
        setSelectedNetwork(response.networks[0] ?? null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Cannot load deposit configuration');
      } finally {
        setConfigLoading(false);
      }
    };

    void loadDepositConfig();
  }, []);

  const handleCopy = () => {
    if (!selectedNetwork) {
      return;
    }
    navigator.clipboard.writeText(selectedNetwork.address);
    alert(t('copy_success') || 'Đã sao chép địa chỉ!');
  };

  const handleSubmit = async () => {
    const currentUser = getStoredUser();
    const parsedAmount = Number(amount);

    if (!currentUser) {
      setError('Please log in again');
      return;
    }

    if (!parsedAmount || parsedAmount <= 0) {
      setError('Vui lòng nhập số tiền hợp lệ');
      return;
    }

    if (!selectedNetwork) {
      setError('Deposit network is unavailable');
      return;
    }

    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await walletApi.createDeposit({
        userId: currentUser.id,
        amount: parsedAmount,
        currency: 'USDT',
        paymentMethod: selectedNetwork.label,
      });

      setMessage(response.message);
      setAmount('0');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Deposit submit failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col relative">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">{t('deposit')}</h1>
        <button className="p-1">
          <ClipboardList size={22} className="text-gray-600" />
        </button>
      </div>

      <div className="w-full p-4 space-y-6">
        {configLoading ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-6 text-sm text-gray-500 shadow-sm">Loading deposit configuration...</div>
        ) : null}

        {/* Network & Address Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-100">
            <div 
              onClick={() => setIsNetworkPickerOpen(true)}
              className="flex items-center justify-between p-5 active:bg-gray-50 transition-colors cursor-pointer"
            >
              <span className="text-gray-900 font-bold text-sm">{t('deposit_type')}</span>
              <div className="flex items-center gap-1 text-gray-500">
                <span className="text-sm">{selectedNetwork?.label || '--'}</span>
                <ChevronRight size={18} />
              </div>
            </div>
            <div className="flex items-center justify-between p-5">
              <span className="text-gray-900 font-bold text-sm">{t('deposit_address')}</span>
              <div className="flex items-center gap-2 max-w-[60%]">
                <span className="text-sm text-gray-500 truncate">{selectedNetwork?.address || '--'}</span>
                <button onClick={handleCopy} disabled={!selectedNetwork} className="p-1 active:scale-90 transition-transform disabled:opacity-50">
                  <Copy size={16} className="text-gray-400" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <p className="text-gray-900 font-bold text-sm">QR Code</p>
          {selectedNetwork?.qrCode ? (
            <img src={selectedNetwork.qrCode} alt={`${selectedNetwork.label} QR`} className="mx-auto h-48 w-48 rounded-2xl border border-gray-100 object-contain" />
          ) : (
            <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50 text-sm text-gray-400">
              QR code not configured by admin yet
            </div>
          )}
        </div>

        {/* Amount Input Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <label className="text-gray-900 font-bold text-sm">{t('input_deposit_amount')}({selectedNetwork?.label || '--'})</label>
          <div className="space-y-4">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full text-2xl font-medium text-gray-800 focus:outline-none placeholder:text-gray-300"
              placeholder="0"
            />
            <p className="text-blue-500 font-bold text-sm">
              ≈ {(parseFloat(amount || '0') * 2700).toLocaleString('vi-VN')} VND
            </p>
          </div>
        </div>

        {/* Upload Proof Section */}
        <div className="space-y-4 pt-2">
          <p className="text-gray-900 font-bold text-sm">{t('upload_proof')}</p>
          <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-gray-100 shadow-sm group active:bg-gray-50 transition-colors cursor-pointer">
            <Camera size={32} className="text-blue-500" />
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4 pb-8">
          {error && (
            <div className="mb-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-500">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-4 rounded-2xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-600">
              {message}
            </div>
          )}
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-400 text-white font-bold rounded-full shadow-lg shadow-blue-200 active:scale-[0.99] transition-all text-lg disabled:opacity-60"
          >
            {loading ? 'Submitting...' : t('confirm')}
          </button>
        </div>
      </div>

      {/* Network Picker Modal */}
      {isPickerOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center">
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px] animate-in fade-in duration-200" 
            onClick={() => setIsNetworkPickerOpen(false)} 
          />
          <div className="relative bg-white w-full rounded-t-[24px] overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
              <button 
                onClick={() => setIsNetworkPickerOpen(false)}
                className="text-gray-400 text-base font-medium"
              >
                {t('cancel')}
              </button>
              <div className="w-12" /> {/* Spacer */}
            </div>
            
            <div className="max-h-[60vh] overflow-y-auto py-4">
              <div className="flex flex-col items-center">
                {networks.map((network) => (
                  <button
                    key={network.id}
                    onClick={() => {
                      setSelectedNetwork(network);
                      setIsNetworkPickerOpen(false);
                    }}
                    className={cn(
                      "w-full py-4 text-center text-lg transition-all active:bg-gray-50",
                      selectedNetwork?.id === network.id 
                        ? "text-blue-500 font-bold" 
                        : "text-gray-800 font-medium"
                    )}
                  >
                    {network.label}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Safe Area Spacer for mobile */}
            <div className="h-8 bg-white" />
          </div>
        </div>
      )}
    </div>
  );
};

export default Deposit;
