import React, { useState } from 'react';
import { Eye, EyeOff, X, Globe, Loader } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useLanguage } from '../contexts/LanguageContext';
import { authApi, type AppUser } from '../lib/api';
import { storeUserSession } from '../lib/session';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LoginProps {
  onNavigateToRegister: () => void;
  onLoginSuccess: (user: AppUser) => void;
  onNavigateToAdminLogin?: () => void;
}

const Login: React.FC<LoginProps> = ({ onNavigateToRegister, onLoginSuccess, onNavigateToAdminLogin }) => {
  const { language, setLanguage, t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
  });

  const languages = [
    { code: 'vi', name: 'Tiếng Việt', flag: '🇻🇳' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'zh', name: '中文', flag: '🇨🇳' },
    { code: 'ms', name: 'Bahasa Melayu', flag: '🇲🇾' },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.identifier.trim()) {
      setError(t('email_phone_required') || 'Please enter email or username');
      return;
    }

    if (!formData.password) {
      setError(t('password_required') || 'Please enter password');
      return;
    }

    setLoading(true);

    try {
      const data = await authApi.login(formData.identifier, formData.password);
      storeUserSession(data.token, data.user);
      setSuccess('Login successful');
      
      // Delay navigation to show success message
      setTimeout(() => {
        onLoginSuccess(data.user);
      }, 500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : t('login_error') || 'Login failed';
      setError(errorMessage);
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#16171d] flex flex-col items-center pt-20 px-4 relative">
      {/* Header */}
      <div className="w-full max-w-lg flex justify-between items-center absolute top-4 left-0 px-8 text-sm text-gray-600 dark:text-gray-400">
        <button className="hover:text-gray-900 transition-colors">{t('download_app')}</button>
        <button 
          onClick={() => setShowLanguageModal(true)}
          className="hover:text-gray-900 transition-colors flex items-center gap-1"
        >
          <Globe size={14} />
          {t('language')}
        </button>
      </div>

      {/* Main Content */}
      <div className="w-full max-w-lg mt-10">
        <div className="mb-12">
          <h1 className="text-3xl font-bold italic text-gray-900 dark:text-white mb-1">{t('login')}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t('welcome_message_short')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          {error && (
            <div className="bg-red-50 text-red-500 text-sm p-4 rounded-xl border border-red-100 flex items-center gap-2 animate-shake">
              <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
              {error}
            </div>
          )}
          {/* Identifier Input */}
          <div className="space-y-2">
            <label className="block text-sm text-gray-500 dark:text-gray-400">{t('email_phone')}</label>
            <input
              type="text"
              name="identifier"
              value={formData.identifier}
              onChange={handleInputChange}
              className="w-full pb-2 border-b border-gray-200 dark:border-gray-800 bg-transparent focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-600"
              placeholder={t('email_phone_placeholder')}
              required
            />
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <label className="block text-sm text-gray-500 dark:text-gray-400">{t('password')}</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full pb-2 border-b border-gray-200 dark:border-gray-800 bg-transparent focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 transition-colors text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-600 pr-10"
                placeholder={t('password_placeholder')}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 bottom-2 text-gray-400 hover:text-gray-600 dark:hover:hover:text-gray-200 transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#1a3a5f] hover:bg-[#142d4a] text-white font-medium rounded-full transition-colors shadow-lg active:transform active:scale-[0.99] text-lg"
          >
            {loading ? 'Loading...' : t('login')}
          </button>
        </form>

        {/* Links */}
        <div className="mt-8 flex justify-between items-center text-sm">
          <div className="text-gray-500 dark:text-gray-400">
            {t('no_account')}{' '}
            <button 
              onClick={onNavigateToRegister}
              className="text-blue-600 hover:underline font-medium"
            >
              {t('register_now')}
            </button>
          </div>
          <a href="#" className="text-blue-600 hover:underline">
            {t('forgot_password')}
          </a>
        </div>

        {onNavigateToAdminLogin && (
          <div className="mt-4 text-center">
            <a
              href="/admin"
              className="text-sm text-gray-500 hover:text-blue-600"
            >
              Admin Login
            </a>
          </div>
        )}
      </div>

      {/* Language Modal Overlay */}
      {showLanguageModal && (
        <div className="fixed inset-0 bg-black/40 flex items-end justify-center z-50 transition-opacity">
          <div className="w-full max-w-lg bg-white dark:bg-[#1f2128] rounded-t-3xl p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-8 relative border-b dark:border-gray-800 pb-4">
              <div className="w-full text-center">
                <h2 className="text-xl font-medium text-blue-600">{t('language')}</h2>
              </div>
              <button 
                onClick={() => setShowLanguageModal(false)}
                className="absolute right-0 text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-800 p-1 rounded-full transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4 pb-8">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code as any);
                    setShowLanguageModal(false);
                  }}
                  className={cn(
                    "w-full py-4 px-6 flex items-center justify-between rounded-xl transition-colors",
                    language === lang.code 
                      ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 font-bold" 
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{lang.flag}</span>
                    <span className="text-lg">{lang.name}</span>
                  </div>
                  {language === lang.code && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
