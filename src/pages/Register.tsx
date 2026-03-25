import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Mail, Lock, User, Gift, BookOpen } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { authApi, type AppUser } from '../lib/api';
import { storeUserSession } from '../lib/session';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface RegisterProps {
  onNavigateToLogin: () => void;
  onRegisterSuccess: (user: AppUser) => void;
}

const Register: React.FC<RegisterProps> = ({ onNavigateToLogin, onRegisterSuccess }) => {
  const [registerType, setRegisterType] = useState<'email' | 'phone'>('email');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    code: '',
    password: '',
    confirmPassword: '',
    inviteCode: '',
  });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSendCode = () => {
    if (countdown === 0) {
      setCountdown(60);
      console.log('Sending code to:', registerType === 'email' ? formData.email : `+84 ${formData.phone}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const identifier = registerType === 'email' ? formData.email.trim() : formData.phone.trim();
    if (!identifier || !formData.password || !formData.confirmPassword) {
      setError('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);

    try {
      const username =
        registerType === 'email'
          ? formData.email.split('@')[0] || `user${Date.now()}`
          : `user${formData.phone.replace(/\D/g, '')}`;

      const response = await authApi.register({
        username,
        email: registerType === 'email' ? formData.email.trim() : `${username}@example.com`,
        phone: registerType === 'phone' ? formData.phone.trim() : '',
        password: formData.password,
      });

      storeUserSession(response.token, response.user);
      onRegisterSuccess(response.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fffdf6] flex flex-col items-center pt-12 px-4 relative font-sans">
      {/* Floating Chat Icon (Bottom Right) */}
      <div className="fixed bottom-8 right-8 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
          <span className="text-blue-500 text-xl">💬</span>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="w-full max-w-5xl">
        <div className="mb-12">
          <h1 className="text-3xl font-bold italic text-gray-900 mb-1">Đăng nhập</h1>
          <p className="text-sm text-gray-500">Chào mừng bạn đến với trang web</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setRegisterType('email')}
              className={cn(
                "flex-1 py-4 text-center text-sm font-medium transition-colors relative",
                registerType === 'email' ? "text-gray-900" : "text-gray-400 hover:text-gray-600"
              )}
            >
              Email
              {registerType === 'email' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-blue-600" />}
            </button>
            <button
              onClick={() => setRegisterType('phone')}
              className={cn(
                "flex-1 py-4 text-center text-sm font-medium transition-colors relative",
                registerType === 'phone' ? "text-gray-900" : "text-gray-400 hover:text-gray-600"
              )}
            >
              Số điện thoại
              {registerType === 'phone' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-blue-600" />}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            {error && (
              <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-500">
                {error}
              </div>
            )}
            {/* 1. Identifier Input (Email or Phone) */}
            <div className="relative border-b border-gray-200 py-2 flex items-center gap-4 group focus-within:border-blue-500 transition-colors">
              {registerType === 'email' ? (
                <>
                  <User className="text-gray-400" size={20} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="flex-1 bg-transparent focus:outline-none text-gray-900 placeholder-gray-300"
                    placeholder="Vui lòng nhập email"
                  />
                </>
              ) : (
                <>
                  <span className="text-gray-900 font-medium pl-2">+84</span>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="flex-1 bg-transparent focus:outline-none text-gray-900 placeholder-gray-300"
                    placeholder="Số điện thoại cá nhân"
                  />
                </>
              )}
            </div>

            {/* 2. Verification Code */}
            <div className="relative border-b border-gray-200 py-2 flex items-center gap-4 group focus-within:border-blue-500 transition-colors">
              <BookOpen className="text-gray-400" size={20} />
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleInputChange}
                className="flex-1 bg-transparent focus:outline-none text-gray-900 placeholder-gray-300"
                placeholder="Vui lòng nhập mã xác nhận"
              />
              <button
                type="button"
                onClick={handleSendCode}
                disabled={countdown > 0}
                className={cn(
                  "px-6 py-1.5 rounded-full text-sm font-medium transition-all shadow-sm",
                  countdown > 0 
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                    : "bg-blue-500 text-white hover:bg-blue-600 active:scale-95"
                )}
              >
                {countdown > 0 ? `${countdown}s` : 'Gửi mã'}
              </button>
            </div>

            {/* 3. Password */}
            <div className="relative border-b border-gray-200 py-2 flex items-center gap-4 group focus-within:border-blue-500 transition-colors">
              <Lock className="text-gray-400" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="flex-1 bg-transparent focus:outline-none text-gray-900 placeholder-gray-300 pr-10"
                placeholder="Vui lòng nhập mật khẩu"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* 4. Confirm Password */}
            <div className="relative border-b border-gray-200 py-2 flex items-center gap-4 group focus-within:border-blue-500 transition-colors">
              <Lock className="text-gray-400" size={20} />
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="flex-1 bg-transparent focus:outline-none text-gray-900 placeholder-gray-300 pr-10"
                placeholder="Vui lòng nhập lại mật khẩu"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-0 text-gray-400 hover:text-gray-600 transition-colors"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* 5. Invite Code */}
            <div className="relative border-b border-gray-200 py-2 flex items-center gap-4 group focus-within:border-blue-500 transition-colors">
              <Gift className="text-gray-400" size={20} />
              <input
                type="text"
                name="inviteCode"
                value={formData.inviteCode}
                onChange={handleInputChange}
                className="flex-1 bg-transparent focus:outline-none text-gray-900 placeholder-gray-300"
                placeholder="ID giới thiệu"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-4 space-y-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-full transition-all shadow-md active:scale-[0.99] text-lg"
              >
                {loading ? 'Đang xử lý...' : 'Đăng ký ngay'}
              </button>
              <div className="text-center">
                <button
                  type="button"
                  onClick={onNavigateToLogin}
                  className="text-blue-500 hover:underline text-sm font-medium"
                >
                  Quay lại đăng nhập
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
