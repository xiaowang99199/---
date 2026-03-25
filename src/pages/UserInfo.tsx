import React from 'react';
import { ChevronLeft, ChevronRight, User, Mail, Phone, Calendar, ShieldCheck, BadgeCheck, ShieldAlert, Camera } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { AppUser } from '../lib/api';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface UserInfoProps {
  onBack: () => void;
  onNavigateToChangePhone: () => void;
  currentUser: AppUser | null;
}

const UserInfo: React.FC<UserInfoProps> = ({ onBack, onNavigateToChangePhone, currentUser }) => {
  const { t } = useLanguage();

  const userData = {
    name: currentUser?.username || 'NGUYEN VAN TOI',
    gender: t('male'),
    birthday: '05/02/1999',
    idNumber: '024099011246',
    phone: currentUser?.phone || '+84 123 456 789',
    email: currentUser?.email || 'Along2678@gmail.com',
    kycLevel:
      currentUser?.kyc === 'verified'
        ? 3
        : currentUser?.kyc === 'pending'
          ? 2
          : currentUser?.kyc === 'rejected'
            ? 1
            : 0,
  };

  const kycLevels = [
    { level: 1, label: t('kyc_lv1'), icon: ShieldCheck, color: 'text-blue-500' },
    { level: 2, label: t('kyc_lv2'), icon: BadgeCheck, color: 'text-orange-500' },
    { level: 3, label: t('kyc_lv3'), icon: ShieldAlert, color: 'text-purple-500' },
  ];

  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">{t('personal_info')}</h1>
        <div className="w-8" />
      </div>

      <div className="w-full p-4 space-y-6">
        {/* Avatar Section */}
        <div className="flex flex-col items-center justify-center py-8 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="relative group cursor-pointer active:scale-95 transition-transform">
            <div className="w-24 h-24 rounded-full border-4 border-blue-50 shadow-xl overflow-hidden bg-gray-100">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Along" alt="avatar" className="w-full h-full object-cover" />
            </div>
            <div className="absolute bottom-0 right-0 p-2 bg-blue-500 rounded-full border-2 border-white shadow-lg text-white">
              <Camera size={16} />
            </div>
          </div>
          <p className="mt-4 text-xs text-gray-400 font-medium">Nhấn để thay đổi ảnh đại diện</p>
        </div>

        {/* Basic Info Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50 overflow-hidden">
          <InfoItem label={t('full_name')} value={userData.name} />
          <InfoItem label={t('id_number')} value={userData.idNumber} />
          <InfoItem label={t('gender')} value={userData.gender} />
          <InfoItem label={t('birthday')} value={userData.birthday} />
        </div>

        {/* Contact Info Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50 overflow-hidden">
          <InfoItem label={t('phone')} value={userData.phone} isVerified onClick={onNavigateToChangePhone} />
          <InfoItem label={t('email')} value={userData.email} isVerified />
        </div>

        {/* KYC Verification Section */}
        <div className="space-y-3">
          <h2 className="px-2 text-sm font-bold text-gray-400 uppercase tracking-wider">
            {t('kyc_status')}
          </h2>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50 overflow-hidden">
            {kycLevels.map((kyc) => (
              <div key={kyc.level} className="flex items-center justify-between p-5 active:bg-gray-50 transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className={cn("p-2 rounded-xl bg-gray-50", kyc.color)}>
                    <kyc.icon size={22} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-gray-800">{kyc.label}</span>
                    <span className={cn(
                      "text-[10px] font-medium",
                      userData.kycLevel >= kyc.level ? "text-green-500" : "text-gray-400"
                    )}>
                      {userData.kycLevel >= kyc.level ? t('verified') : t('not_verified')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {userData.kycLevel >= kyc.level && (
                    <div className="px-2 py-0.5 bg-green-50 text-green-600 text-[10px] font-bold rounded border border-green-100">
                      PASS
                    </div>
                  )}
                  <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-400 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ label, value, isVerified = false, onClick }: { label: string, value: string, isVerified?: boolean, onClick?: () => void }) => (
  <div 
    onClick={onClick}
    className="flex items-center justify-between p-5 active:bg-gray-50 transition-colors cursor-pointer group"
  >
    <span className="text-sm font-bold text-gray-800">{label}</span>
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-500 font-medium">{value}</span>
      {isVerified && <BadgeCheck size={16} className="text-blue-500" />}
      <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-400 transition-colors" />
    </div>
  </div>
);

export default UserInfo;
