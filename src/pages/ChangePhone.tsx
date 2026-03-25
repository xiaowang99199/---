import React, { useState, useEffect } from 'react';
import { ChevronLeft, Phone, ShieldCheck, Timer } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ChangePhoneProps {
  onBack: () => void;
  onSuccess: (newPhone: string) => void;
}

const ChangePhone: React.FC<ChangePhoneProps> = ({ onBack, onSuccess }) => {
  const { t } = useLanguage();
  const [newPhone, setNewPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState('');

  // Simulation: Check if the last change was within 30 days
  // In a real app, this would be a server-side check
  const [canChange] = useState(true); 

  useEffect(() => {
    let timer: any;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleSendOtp = () => {
    if (!newPhone) {
      setError(t('email_phone_placeholder'));
      return;
    }
    setIsOtpSent(true);
    setCountdown(60);
    setError('');
    alert(t('otp_sent'));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOtpSent) return;
    
    // Simulation: Verify OTP (e.g., '123456')
    if (otp === '123456') {
      alert(t('change_success'));
      onSuccess(newPhone);
      onBack();
    } else {
      setError(t('invalid_otp'));
    }
  };

  if (!canChange) {
    return (
      <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col items-center p-6">
        <div className="w-full flex items-center mb-12">
          <button onClick={onBack} className="p-1"><ChevronLeft size={24} /></button>
        </div>
        <div className="bg-orange-50 border border-orange-100 p-6 rounded-2xl text-center space-y-4">
          <Timer size={48} className="text-orange-500 mx-auto" />
          <p className="text-orange-800 font-medium">{t('phone_change_limit')}</p>
          <button onClick={onBack} className="text-blue-600 font-bold underline">{t('cancel')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">{t('change_phone')}</h1>
        <div className="w-8" />
      </div>

      <div className="w-full p-6 space-y-8">
        <div className="space-y-2">
          <p className="text-sm text-gray-400 font-medium">{t('phone_change_limit')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 text-red-500 text-sm p-4 rounded-xl border border-red-100 animate-shake">
              {error}
            </div>
          )}

          {/* New Phone Input */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <Phone size={16} className="text-blue-500" />
              {t('new_phone')}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+84..."
                className="flex-1 px-4 py-3.5 bg-white border border-gray-100 rounded-xl text-gray-800 shadow-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
              />
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={countdown > 0}
                className={cn(
                  "px-4 rounded-xl font-bold text-sm transition-all shadow-sm active:scale-95",
                  countdown > 0 
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                    : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                )}
              >
                {countdown > 0 ? `${countdown}s` : t('send_otp')}
              </button>
            </div>
          </div>

          {/* OTP Input */}
          {isOtpSent && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                <ShieldCheck size={16} className="text-blue-500" />
                {t('otp_code')}
              </label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Ex: 123456"
                className="w-full px-4 py-3.5 bg-white border border-gray-100 rounded-xl text-gray-800 shadow-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none tracking-widest text-center text-xl font-bold"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={!isOtpSent}
            className={cn(
              "w-full py-4 font-bold rounded-full shadow-lg transition-all text-lg mt-8",
              isOtpSent 
                ? "bg-blue-500 hover:bg-blue-600 text-white shadow-blue-200 active:scale-[0.99]" 
                : "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
            )}
          >
            {t('confirm')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangePhone;
