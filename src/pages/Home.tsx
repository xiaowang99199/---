import React from 'react';
import { 
  Wallet, 
  UserPlus, 
  Headset, 
  CreditCard, 
  Bell, 
  ShoppingBag, 
  RefreshCw,
  Home as HomeIcon,
  BarChart2,
  FileText,
  User,
  ChevronRight,
  Star
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useLanguage } from '../contexts/LanguageContext';

import walletIcon from '../assets/icons/wallet_icon.png';
import inviteIcon from '../assets/icons/invite_icon.png';
import supportIcon from '../assets/icons/support_icon.png';
import bankIcon from '../assets/icons/bank_icon.png';
import buyIcon from '../assets/icons/buy_icon.png';
import sellIcon from '../assets/icons/sell_icon.png';
import btcIcon from '../assets/icons/btc.png';
import ethIcon from '../assets/icons/eth.png';
import usdtIcon from '../assets/icons/usdt.png';
import adaIcon from '../assets/icons/ada.png';
import bchIcon from '../assets/icons/bch.png';
import daiIcon from '../assets/icons/dai.png';
import eosIcon from '../assets/icons/eos.png';
import etcIcon from '../assets/icons/etc.png';
import ltcIcon from '../assets/icons/ltc.png';
import trxIcon from '../assets/icons/trx.png';

const cryptoIcons: Record<string, string> = {
  BTC: btcIcon,
  ETH: ethIcon,
  USDT: usdtIcon,
  ADA: adaIcon,
  BCH: bchIcon,
  DAI: daiIcon,
  EOS: eosIcon,
  ETC: etcIcon,
  LTC: ltcIcon,
  TRX: trxIcon,
};

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface HomeProps {
  onNavigateToWallet: () => void;
  onNavigateToInvite: () => void;
  onNavigateToSupport: () => void;
  onNavigateToBank: () => void;
  onNavigateToSell: () => void;
  onNavigateToTradingHall: () => void;
  onNavigateToOrderList: () => void;
  onNavigateToProfile: () => void;
  onLogout?: () => void;
}

const Home: React.FC<HomeProps> = ({ 
  onNavigateToWallet, 
  onNavigateToInvite, 
  onNavigateToSupport, 
  onNavigateToBank, 
  onNavigateToSell, 
  onNavigateToTradingHall,
  onNavigateToOrderList,
  onNavigateToProfile,
}) => {
  const { t } = useLanguage();
  const quickActions = [
    { icon: walletIcon, label: t('wallet_history'), color: 'bg-transparent', isImage: true, onClick: onNavigateToWallet },
    { icon: inviteIcon, label: t('invite_register'), color: 'bg-transparent', isImage: true, onClick: onNavigateToInvite },
    { icon: supportIcon, label: t('support'), color: 'bg-transparent', isImage: true, onClick: onNavigateToSupport },
    { icon: bankIcon, label: t('bank_link'), color: 'bg-transparent', isImage: true, onClick: onNavigateToBank },
  ];

  const featuredMarkets = [
    { symbol: 'BTC', pair: '/ VND', price: '1736453057.30', change: '-2.00%', isDown: true },
    { symbol: 'ETH', pair: '/ VND', price: '53079651.30', change: '-1.84%', isDown: true },
    { symbol: 'USDT', pair: '/ VND', price: '25090.00', change: '-0.00%', isDown: true },
  ];

  const spotMarkets = [
    { symbol: 'BTC', change: '-2.01%', price: '$ 69,198.93', isStarred: false },
    { symbol: 'ETH', change: '-1.84%', price: '$ 2,115.57', isStarred: false },
    { symbol: 'USDT', change: '0.00%', price: '$ 1.00', isStarred: true },
    { symbol: 'TRX', change: '-0.22%', price: '$ 0.31', isStarred: false },
    { symbol: 'BCH', change: '+0.12%', price: '$ 466.68', isStarred: true },
    { symbol: 'EOS', change: '0.00%', price: '$ 1.00', isStarred: false },
    { symbol: 'LTC', change: '-2.06%', price: '$ 54.58', isStarred: true },
    { symbol: 'ADA', change: '-2.74%', price: '$ 0.26', isStarred: true },
    { symbol: 'DAI', change: '+0.01%', price: '$ 1.00', isStarred: true },
    { symbol: 'XRP', change: '-1.81%', price: '$ 1.41', isStarred: true },
    { symbol: 'ETC', change: '-2.19%', price: '$ 8.24', isStarred: true },
  ];

  return (
    <div className="min-h-screen bg-[#fffdf9] pb-20 font-sans">
      {/* 1. Banner Section */}
      <div className="relative w-full aspect-[2.4/1] overflow-hidden">
        <img 
          src="https://hontapuro.com/static/images/banner.png" 
          alt="Banner" 
          className="w-full h-full object-cover"
        />
        
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white px-6 text-center">
        </div>
      </div>

      {/* 2. Quick Actions */}
      <div className="bg-white px-4 py-6 grid grid-cols-4 gap-2">
        {quickActions.map((action, i) => (
          <div 
            key={i} 
            onClick={(action as any).onClick}
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center text-white transition-transform group-active:scale-90 shadow-sm overflow-hidden",
              action.color
            )}>
              {action.isImage ? (
                <img src={action.icon as string} alt={action.label} className="w-full h-full object-cover" />
              ) : (
                (action.icon as any)
              )}
            </div>
            <span className="text-[10px] text-gray-600 text-center leading-tight px-1 font-medium">
              {action.label}
            </span>
          </div>
        ))}
      </div>

      {/* 3. Announcement Bar */}
      <div className="mx-4 my-4 bg-blue-50/50 rounded-full px-4 py-2 flex items-center gap-3 border border-blue-100/50">
        <Bell className="text-blue-500 shrink-0" size={16} />
        <div className="flex-1 overflow-hidden whitespace-nowrap">
          <p className="text-xs text-blue-800/80 animate-marquee inline-block">
            {t('welcome_message')}
          </p>
        </div>
        <ChevronRight className="text-gray-400 shrink-0" size={14} />
      </div>

      {/* 4. Transaction Cards */}
      <div className="px-4 grid grid-cols-2 gap-3 mb-6">
        {/* Buy Card */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-transparent flex items-center justify-center">
              <img src={buyIcon} alt="Buy" className="w-full h-full object-contain" />
            </div>
            <span className="text-xs font-bold text-gray-800">{t('quick_trade')}</span>
          </div>
          <button className="w-full py-2 bg-blue-400 text-white text-sm font-bold rounded-full shadow-md shadow-blue-200 active:scale-95 transition-transform">
            {t('buy')}
          </button>
        </div>
        {/* P2P Card */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-transparent flex items-center justify-center">
              <img src={sellIcon} alt="P2P" className="w-full h-full object-contain" />
            </div>
            <span className="text-xs font-bold text-gray-800">{t('p2p_trade')}</span>
          </div>
          <button 
            onClick={onNavigateToSell}
            className="w-full py-2 bg-blue-500 text-white text-sm font-bold rounded-full shadow-md shadow-blue-200 active:scale-95 transition-transform"
          >
            {t('sell')}
          </button>
        </div>
      </div>

      {/* 5. Featured Markets (Horizontal Scroll) */}
      <div className="px-4 mb-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">{t('special_notice')}</h3>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {featuredMarkets.map((market, i) => (
            <div key={i} className="min-w-[140px] bg-white p-4 rounded-2xl shadow-sm border border-gray-50 shrink-0">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center overflow-hidden">
                  {cryptoIcons[market.symbol] ? (
                    <img src={cryptoIcons[market.symbol]} alt={market.symbol} className="w-full h-full object-contain" />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center text-xs font-bold">
                      {market.symbol[0]}
                    </div>
                  )}
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-bold text-gray-900">{market.symbol}</span>
                  <span className="text-[10px] text-gray-400 font-medium">{market.pair}</span>
                </div>
              </div>
              <p className="text-sm font-bold text-gray-900 mb-1">{market.price}</p>
              <p className={cn(
                "text-xs font-medium",
                market.isDown ? "text-red-500" : "text-green-500"
              )}>
                {market.isDown ? '▼' : '▲'} {market.change}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Spot Market List */}
      <div className="px-4">
        <h3 className="text-lg font-bold text-gray-900 mb-4">{t('spot_market')}</h3>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-50 divide-y divide-gray-50 overflow-hidden">
          {spotMarkets.map((market, i) => (
            <div key={i} className="flex items-center justify-between p-4 active:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <Star 
                  size={18}
                  className={cn(
                    "transition-colors",
                    market.isStarred ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                  )} 
                />
                <div className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden bg-gray-50">
                  {cryptoIcons[market.symbol] ? (
                    <img src={cryptoIcons[market.symbol]} alt={market.symbol} className="w-full h-full object-contain p-1" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white font-bold text-sm bg-gray-400">
                      {market.symbol[0]}
                    </div>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-bold text-gray-900">{market.symbol}</span>
                  </div>
                  <span className={cn(
                    "text-xs font-medium",
                    market.change.startsWith('+') ? "text-green-500" : 
                    market.change === '0.00%' ? "text-gray-400" : "text-red-500"
                  )}>
                    {market.change}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-base font-bold text-gray-900">{market.price}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 7. Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex items-center justify-around py-2 z-40">
        <NavItem icon={HomeIcon} label="Trang chủ" active />
        <NavItem icon={BarChart2} label="Sảnh" onClick={onNavigateToTradingHall} />
        <NavItem icon={FileText} label="Đơn hàng" onClick={onNavigateToOrderList} />
        <NavItem icon={User} label="Cá nhân" onClick={onNavigateToProfile} />
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
      `}</style>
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

export default Home;
