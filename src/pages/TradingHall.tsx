import React, { useEffect, useState } from 'react';
import {
  Home as HomeIcon,
  BarChart2,
  FileText,
  User,
  ClipboardList,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ordersApi, type AppUser, type MarketOffer } from '../lib/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TradingHallProps {
  onNavigateToHome: () => void;
  onNavigateToOrderList: () => void;
  onNavigateToProfile: () => void;
  onNavigateToDeposit: () => void;
  onNavigateToWithdraw: () => void;
  onNavigateToKYCUpload: () => void;
  onLogout: () => void;
  currentUser: AppUser | null;
}

const parseCountdown = (value: string) => {
  const [hours = '0', minutes = '0', seconds = '0'] = value.split(':');
  return Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds);
};

const formatCountdown = (totalSeconds: number) => {
  const normalized = Math.max(totalSeconds, 0);
  const hours = String(Math.floor(normalized / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((normalized % 3600) / 60)).padStart(2, '0');
  const seconds = String(normalized % 60).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
};

const exchangeRate = 2700;

const TradingHall: React.FC<TradingHallProps> = ({
  onNavigateToHome,
  onNavigateToOrderList,
  onNavigateToProfile,
  onNavigateToDeposit,
  onNavigateToWithdraw,
  onNavigateToKYCUpload,
  currentUser,
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('Bán cho thương gia');
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [sellAmount, setSellAmount] = useState('');
  const [marketList, setMarketList] = useState<MarketOffer[]>([]);
  const [selectedOffer, setSelectedOffer] = useState<MarketOffer | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadMarkets = async () => {
      try {
        const response = await ordersApi.getMarkets();
        setMarketList(response.offers);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Cannot load market data');
      } finally {
        setLoading(false);
      }
    };

    void loadMarkets();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMarketList((previous) =>
        previous.map((item) => ({
          ...item,
          countdown: formatCountdown(parseCountdown(item.countdown) - 1),
        })),
      );
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const handleCreateOrder = async () => {
    if (!currentUser || !selectedOffer) {
      setError('Please log in again');
      return;
    }

    const amount = Number(sellAmount);
    if (!amount || amount <= 0) {
      setError('Vui lòng nhập số lượng hợp lệ');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await ordersApi.create({
        userId: currentUser.id,
        type: 'sell',
        crypto: 'USDT',
        amount,
        price: selectedOffer.unitPrice,
      });

      setIsSellModalOpen(false);
      setSellAmount('');
      setSelectedOffer(null);
      onNavigateToOrderList();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order submit failed');
    } finally {
      setSubmitting(false);
    }
  };

  const displayName = currentUser?.email || currentUser?.username || 'Along2678@gmail';
  const isVerified = currentUser?.kyc === 'verified';
  const vipLabel = `VIP${currentUser?.vipLevel ?? 1} Member`;

  return (
    <div className="min-h-screen bg-[#fffdf9] pb-20 font-sans">
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="w-8" />
        <h1 className="text-lg font-bold text-gray-800">Sảnh giao dịch</h1>
        <button className="p-1">
          <ClipboardList size={22} className="text-gray-400" />
        </button>
      </div>

      <div className="p-4 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full border-2 border-white shadow-md overflow-hidden bg-gray-200">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Along" alt="avatar" className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-gray-900 font-bold text-lg">{displayName}</span>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center px-2 py-0.5 bg-orange-100 rounded-md border border-orange-200 w-fit shadow-sm">
                <span className="text-[10px] text-orange-600 font-bold">💎 {vipLabel}</span>
              </div>
              <div className="flex items-center px-2 py-0.5 bg-green-100 rounded-md border border-green-200 w-fit shadow-sm">
                <span className="text-[10px] text-green-600 font-bold">
                  {isVerified ? '✅ Verified' : '⏳ KYC Pending'}
                </span>
              </div>
              <button
                onClick={onNavigateToKYCUpload}
                className="flex items-center px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md border border-blue-100 w-fit shadow-sm active:scale-95 transition-all"
              >
                <span className="text-[10px] font-bold">📄 {t('upload_id_card')}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-50 space-y-6">
          <div className="space-y-1">
            <p className="text-sm text-gray-400 font-medium">{t('monthly_cumulative_deposit')}</p>
            <p className="text-2xl font-bold text-gray-900">0.00 USDT</p>
            <p className="text-xs italic text-gray-500 font-medium tracking-tight">
              Số dư hiện tại được đồng bộ với yêu cầu nạp/rút đã được duyệt từ后台。
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={onNavigateToDeposit}
              className="rounded-2xl bg-blue-50 px-4 py-3 text-sm font-bold text-blue-600"
            >
              {t('deposit')}
            </button>
            <button
              onClick={onNavigateToWithdraw}
              className="rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700"
            >
              {t('withdraw')}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-50 overflow-hidden">
          <div className="flex border-b border-gray-50 bg-gray-50/30">
            <button
              onClick={() => setActiveTab('Đơn hàng phúc lợi')}
              className={cn(
                'flex-1 py-4 text-sm font-bold transition-colors relative',
                activeTab === 'Đơn hàng phúc lợi' ? 'text-gray-900' : 'text-gray-400',
              )}
            >
              Đơn hàng phúc lợi
              {activeTab === 'Đơn hàng phúc lợi' && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-blue-600" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('Bán cho thương gia')}
              className={cn(
                'flex-1 py-4 text-sm font-bold transition-colors relative',
                activeTab === 'Bán cho thương gia' ? 'text-gray-900' : 'text-gray-400',
              )}
            >
              Bán cho thương gia
              {activeTab === 'Bán cho thương gia' && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-blue-600" />
              )}
            </button>
          </div>

          <div className="divide-y divide-gray-50 min-h-[400px]">
            {activeTab === 'Đơn hàng phúc lợi' ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <p className="text-sm">Không có dữ liệu</p>
              </div>
            ) : loading ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <p className="text-sm">Đang tải dữ liệu...</p>
              </div>
            ) : error && marketList.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-red-400">
                <p className="text-sm">{error}</p>
              </div>
            ) : (
              marketList.map((item) => (
                <div key={item.id} className="p-5 space-y-1">
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <p className="text-base text-gray-900 font-medium">
                        Đếm ngược:<span className="font-bold"> {item.countdown}</span>
                      </p>
                      <p className="text-base text-gray-900 font-medium">{item.email}</p>
                    </div>
                    <span className="text-base font-bold text-gray-500">{item.percentage}</span>
                  </div>

                  <div className="space-y-0.5">
                    <p className="text-base">
                      <span className="text-gray-900 font-bold">Đơn giá: </span>
                      <span className="text-gray-500 font-bold">{item.unitPrice}</span>
                    </p>
                    <p className="text-base">
                      <span className="text-gray-900 font-bold">Số lượng: </span>
                      <span className="text-gray-500 font-medium tracking-tight">
                        {item.quantity.toLocaleString()} USDT
                      </span>
                    </p>
                    <p className="text-base">
                      <span className="text-gray-900 font-bold">Khả dụng: </span>
                      <span className="text-gray-500 font-medium tracking-tight">
                        {item.available.toLocaleString()} USDT
                      </span>
                    </p>
                    <p className="text-base">
                      <span className="text-gray-900 font-bold">Giới hạn lệnh: </span>
                      <span className="text-gray-500 font-medium tracking-tight">
                        {item.minLimit.toLocaleString()}-{item.maxLimit.toLocaleString()} USDT
                      </span>
                    </p>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => {
                        setSelectedOffer(item);
                        setIsSellModalOpen(true);
                      }}
                      className="px-10 py-2.5 bg-gradient-to-r from-blue-600 to-blue-400 text-white text-base font-bold rounded-full shadow-lg shadow-blue-100 active:scale-95 transition-all"
                    >
                      Bán ra
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex items-center justify-around py-2 z-40">
        <NavItem icon={HomeIcon} label="Trang chủ" onClick={onNavigateToHome} />
        <NavItem icon={BarChart2} label="Sảnh" active />
        <NavItem icon={FileText} label="Đơn hàng" onClick={onNavigateToOrderList} />
        <NavItem icon={User} label="Cá nhân" onClick={onNavigateToProfile} />
      </div>

      {isSellModalOpen && selectedOffer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-[320px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 space-y-6">
              <h3 className="text-center text-lg font-bold text-gray-800">{t('sell_usdt')}</h3>

              <div className="space-y-4">
                <div className="relative border-b border-gray-100 pb-2">
                  <input
                    type="number"
                    value={sellAmount}
                    onChange={(event) => setSellAmount(event.target.value)}
                    placeholder={t('input_usdt_amount')}
                    className="w-full text-center bg-transparent focus:outline-none text-sm text-gray-800 placeholder:text-gray-300"
                  />
                </div>

                <div className="text-center space-y-1">
                  <p className="text-sm font-medium text-gray-800">
                    {t('received_amount')}:
                    <span className="font-bold ml-1">
                      {(Number(sellAmount || '0') * exchangeRate).toLocaleString()} VND
                    </span>
                  </p>
                  <p className="text-xs text-gray-400">
                    Theo đơn giá {selectedOffer.unitPrice.toLocaleString()} / USDT
                  </p>
                </div>

                {error && (
                  <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-500">
                    {error}
                  </div>
                )}
              </div>
            </div>

            <div className="flex border-t border-gray-50 h-16">
              <button
                onClick={() => {
                  setIsSellModalOpen(false);
                  setSellAmount('');
                  setSelectedOffer(null);
                  setError('');
                }}
                className="flex-1 text-white font-bold text-base bg-blue-400 active:bg-blue-500 transition-colors"
              >
                {t('cancel')}
              </button>
              <div className="w-px bg-white/20" />
              <button
                onClick={() => void handleCreateOrder()}
                disabled={submitting}
                className="flex-1 text-white font-bold text-base bg-blue-500 active:bg-blue-600 transition-colors disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : t('confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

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

export default TradingHall;
