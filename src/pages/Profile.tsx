import React, { useState } from 'react';
import { 
  Home as HomeIcon, 
  BarChart2, 
  FileText, 
  User,
  ChevronRight,
  Wallet,
  Users,
  Link2,
  AlertCircle,
  Info,
  History,
  CircleDollarSign,
  PlusCircle,
  MinusCircle,
  X,
  Globe,
  Zap
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useLanguage } from '../contexts/LanguageContext';
import type { AppUser } from '../lib/api';
import { TestPanel } from '../components/TestPanel';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ProfileProps {
  onNavigateToHome: () => void;
  onNavigateToTradingHall: () => void;
  onNavigateToOrderList: () => void;
  onNavigateToMyAssets: () => void;
  onNavigateToTeamList: () => void;
  onNavigateToBank: () => void;
  onNavigateToAccountDetails: () => void;
  onNavigateToPlatformIntro: () => void;
  onNavigateToInterestProfile: () => void;
  onNavigateToDeposit: () => void;
  onNavigateToWithdraw: () => void;
  onNavigateToUserInfo: () => void;
  onLogout: () => void;
  currentUser: AppUser | null;
}

const Profile: React.FC<ProfileProps> = ({ 
  onNavigateToHome, 
  onNavigateToTradingHall, 
  onNavigateToOrderList,
  onNavigateToMyAssets,
  onNavigateToTeamList,
  onNavigateToBank,
  onNavigateToAccountDetails,
  onNavigateToPlatformIntro,
  onNavigateToInterestProfile,
  onNavigateToDeposit,
  onNavigateToWithdraw,
  onNavigateToUserInfo,
  onLogout,
  currentUser,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const [isInterestWalletOpen, setIsInterestWalletOpen] = useState(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
  const [isTestPanelOpen, setIsTestPanelOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(0);
  const [amount, setAmount] = useState('0');

  // Customer balance logic
  const usdtBalance = 0;
  const exchangeRate = 2700;
  const vndBalance = usdtBalance * exchangeRate;
  const displayName = currentUser?.email || currentUser?.username || 'Along2678@gmail';
  const vipLabel = `VIP${currentUser?.vipLevel ?? 1} Member`;

  const plans = [
    { id: 0, label: '30 Ngày,3.50% Lãi suất', activeColor: 'bg-[#fbb016]' },
    { id: 1, label: '30 Ngày,4.00% Lãi suất', activeColor: 'bg-[#b8b8b8]' },
    { id: 2, label: '30 Ngày,4.60% Lãi suất', activeColor: 'bg-[#b8b8b8]' },
    { id: 3, label: '30 Ngày,5.80% Lãi suất', activeColor: 'bg-[#b8b8b8]' },
    { id: 4, label: '30 Ngày,7.00% Lãi suất', activeColor: 'bg-[#b8b8b8]' },
  ];

  const languages = [
    { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
    { code: 'ms', name: 'Bahasa Melayu', flag: '🇲🇾' },
  ];

  const menuItems = [
    { icon: CircleDollarSign, label: t('my_assets'), color: 'text-blue-500', onClick: onNavigateToMyAssets },
    { icon: Users, label: t('team_list'), color: 'text-blue-400', onClick: onNavigateToTeamList },
    { icon: Link2, label: t('bank_link'), color: 'text-blue-500', onClick: onNavigateToBank },
    { icon: AlertCircle, label: t('account_details'), color: 'text-blue-400', onClick: onNavigateToAccountDetails },
    { icon: Info, label: t('platform_intro'), color: 'text-blue-500', onClick: onNavigateToPlatformIntro },
    { icon: MinusCircle, label: t('interest_profile'), color: 'text-blue-400', onClick: onNavigateToInterestProfile },
    { icon: CircleDollarSign, label: t('interest_wallet'), color: 'text-blue-500', onClick: () => setIsInterestWalletOpen(true) },
    { icon: Globe, label: 'Ngôn ngữ / Language', color: 'text-gray-500', onClick: () => setIsLanguageModalOpen(true) },
    { icon: Zap, label: 'Test Panel', color: 'text-purple-500', onClick: () => setIsTestPanelOpen(true) },
  ];

  return (
    <div className="min-h-screen bg-[#fffdf9] pb-20 font-sans relative">
      {/* Header */}
      <div className="bg-white px-4 py-3 border-b border-gray-100 sticky top-0 z-50 text-center">
        <h1 className="text-lg font-bold text-gray-800">{t('profile')}</h1>
      </div>

      <div className="p-4 space-y-6">
        {/* User Info Section */}
        <div 
          onClick={onNavigateToUserInfo}
          className="flex items-center gap-3 active:opacity-70 transition-opacity cursor-pointer"
        >
          <div className="w-16 h-16 rounded-full border-2 border-white shadow-md overflow-hidden bg-gray-200">
             <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Along" alt="avatar" className="w-full h-full object-cover" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-gray-900 font-bold text-xl">{displayName}</span>
            <div className="flex items-center gap-2">
              <div className="flex items-center px-2 py-0.5 bg-orange-100 rounded-md border border-orange-200 shadow-sm">
                <span className="text-[10px] text-orange-600 font-bold">💎 {vipLabel}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Assets Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-50 overflow-hidden">
          <div className="grid grid-cols-2 divide-x divide-gray-50">
            <div className="p-6 space-y-1">
              <p className="text-xs text-gray-400 font-medium">Số dư tài khoản(USDT)</p>
              <p className="text-xl font-bold text-gray-900">0.00</p>
            </div>
            <div className="p-6 space-y-1 text-right">
              <p className="text-xs text-gray-400 font-medium">Số dư tài khoản(VND)</p>
              <p className="text-lg font-bold text-gray-900 truncate">{vndBalance.toLocaleString('vi-VN')}.00</p>
            </div>
          </div>
          <div className="grid grid-cols-2 border-t border-gray-50">
            <button 
              onClick={onNavigateToDeposit}
              className="flex items-center justify-center gap-2 py-4 text-sm font-bold text-gray-700 active:bg-gray-50 transition-colors"
            >
              <PlusCircle size={18} className="text-gray-300" />
              {t('deposit')}
            </button>
            <button 
              onClick={onNavigateToWithdraw}
              className="flex items-center justify-center gap-2 py-4 text-sm font-bold text-gray-700 border-l border-gray-50 active:bg-gray-50 transition-colors"
            >
              <MinusCircle size={18} className="text-gray-300" />
              {t('withdraw')}
            </button>
          </div>
        </div>

        {/* Menu List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-50 divide-y divide-gray-50 overflow-hidden">
          {menuItems.map((item, i) => (
            <div 
              key={i} 
              onClick={(item as any).onClick}
              className="flex items-center justify-between p-4 active:bg-gray-50 transition-colors group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className={cn("w-8 h-8 rounded-full flex items-center justify-center bg-gray-50", item.color)}>
                  <item.icon size={20} />
                </div>
                <span className="text-sm font-medium text-gray-700">{item.label}</span>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </div>
          ))}
        </div>

        {/* Logout Button */}
        <div className="pt-4">
          <button 
            onClick={onLogout}
            className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-full shadow-lg shadow-blue-200 active:scale-[0.99] transition-all text-lg"
          >
            {t('logout')}
          </button>
        </div>
      </div>

      {/* Language Modal */}
      {isLanguageModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setIsLanguageModalOpen(false)} />
          <div className="relative bg-white w-full max-w-[340px] rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 space-y-4">
              <h2 className="text-xl font-bold text-center text-gray-800 mb-6">Chọn ngôn ngữ / Select Language</h2>
              <div className="grid grid-cols-1 gap-3">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code as any);
                      setIsLanguageModalOpen(false);
                    }}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-2xl border transition-all active:scale-[0.98]",
                      language === lang.code 
                        ? "border-blue-500 bg-blue-50 text-blue-600 font-bold" 
                        : "border-gray-100 bg-gray-50 text-gray-700 font-medium"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{lang.flag}</span>
                      <span>{lang.name}</span>
                    </div>
                    {language === lang.code && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interest Wallet Modal */}
      {isInterestWalletOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setIsInterestWalletOpen(false)} />
          <div className="relative bg-white w-full max-w-[340px] rounded-[32px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-6 space-y-4">
              <h2 className="text-xl font-bold text-center text-gray-800 mb-6">{t('interest_wallet')}</h2>
              
              <div className="space-y-3">
                {plans.map((plan) => (
                  <button
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={cn(
                      "w-full py-4 rounded-full text-white font-bold text-base shadow-lg transition-all active:scale-[0.98]",
                      selectedPlan === plan.id ? plan.activeColor : "bg-[#b8b8b8]"
                    )}
                  >
                    {plan.label}
                  </button>
                ))}
              </div>

              <div className="pt-4">
                <div className="w-full bg-[#1e7ce2] rounded-2xl py-3 px-6 shadow-inner border border-blue-400/30">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-transparent text-white text-lg font-bold focus:outline-none placeholder:text-blue-100/50"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-6">
                <button 
                  onClick={() => setIsInterestWalletOpen(false)}
                  className="flex-1 py-4 bg-gradient-to-r from-[#1e7ce2] to-[#4facfe] text-white font-bold rounded-full shadow-lg active:scale-95 transition-transform text-base"
                >
                  {t('cancel')}
                </button>
                <button 
                  onClick={() => setIsInterestWalletOpen(false)}
                  className="flex-1 py-4 bg-gradient-to-r from-[#1e7ce2] to-[#4facfe] text-white font-bold rounded-full shadow-lg active:scale-95 transition-transform text-base"
                >
                  {t('confirm')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Test Panel */}
      {isTestPanelOpen && (
        <TestPanel onClose={() => setIsTestPanelOpen(false)} />
      )}

      {/* Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex items-center justify-around py-2 z-40">
        <NavItem icon={HomeIcon} label={t('home')} onClick={onNavigateToHome} />
        <NavItem icon={BarChart2} label={t('trading_hall')} onClick={onNavigateToTradingHall} />
        <NavItem icon={FileText} label={t('orders')} onClick={onNavigateToOrderList} />
        <NavItem icon={User} label={t('profile')} active />
      </div>
    </div>
  );
};

const NavItem = ({ icon: Icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) => (
  <button onClick={onClick} className="flex flex-col items-center gap-1 group">
    <div className={cn(
      "p-1 rounded-lg transition-colors",
      active ? "text-blue-500" : "text-gray-400 group-hover:text-gray-600"
    )}>
      <Icon size={24} />
    </div>
    <span className={cn(
      "text-[10px] font-medium transition-colors",
      active ? "text-blue-500" : "text-gray-400 group-hover:text-gray-600"
    )}>
      {label}
    </span>
  </button>
);

export default Profile;
