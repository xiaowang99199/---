import React, { useState } from 'react';
import { ChevronLeft, Landmark, User, Phone, CreditCard } from 'lucide-react';

interface BankLinkProps {
  onBack: () => void;
}

const BankLink: React.FC<BankLinkProps> = ({ onBack }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    accountNumber: '',
    bankName: '',
  });

  const [isBound, setIsBound] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.fullName && formData.accountNumber && formData.bankName) {
      setIsBound(true);
      // In a real app, this would be an API call
      alert('Liên kết thành công!');
    } else {
      alert('Vui lòng điền đầy đủ thông tin!');
    }
  };

  const inputFields = [
    { name: 'fullName', label: 'Họ và tên', icon: User, placeholder: 'Vui lòng điền tên thật' },
    { name: 'phone', label: 'Số điện thoại', icon: Phone, placeholder: 'Số điện thoại của bạn' },
    { name: 'accountNumber', label: 'Số tài khoản', icon: CreditCard, placeholder: 'Số tài khoản ngân hàng' },
    { name: 'bankName', label: 'Tên ngân hàng', icon: Landmark, placeholder: 'Chọn hoặc điền tên ngân hàng' },
  ];

  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col items-center">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">Liên kết tài khoản ngân hàng</h1>
        <div className="w-8" />
      </div>

      <div className="w-full p-4 space-y-6">
        {isBound ? (
          /* View Mode */
          <div className="bg-white rounded-2xl shadow-sm border border-blue-100 overflow-hidden">
            <div className="divide-y divide-gray-100">
              <div className="flex items-center justify-between p-5">
                <span className="text-gray-400 font-medium">Họ và tên</span>
                <span className="text-gray-800 font-bold">{formData.fullName}</span>
              </div>
              <div className="flex items-center justify-between p-5">
                <span className="text-gray-400 font-medium">Số điện thoại</span>
                <span className="text-gray-800 font-bold">{formData.phone}</span>
              </div>
              <div className="flex items-center justify-between p-5">
                <span className="text-gray-400 font-medium">Số tài khoản</span>
                <span className="text-gray-800 font-bold">{formData.accountNumber}</span>
              </div>
              <div className="flex items-center justify-between p-5">
                <span className="text-gray-400 font-medium">Tên ngân hàng</span>
                <span className="text-gray-800 font-bold">{formData.bankName}</span>
              </div>
            </div>
          </div>
        ) : (
          /* Binding Form */
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
              {inputFields.map((field) => (
                <div key={field.name} className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                    <field.icon size={16} className="text-blue-500" />
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={(formData as any)[field.name]}
                    onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                    placeholder={field.placeholder}
                    className="w-full px-4 py-3.5 bg-gray-50 border border-gray-100 rounded-xl text-gray-800 placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-full shadow-lg shadow-blue-200 active:scale-[0.99] transition-all text-lg"
            >
              Liên kết ngay
            </button>
          </form>
        )}

        {/* Support Hint */}
        <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-100/50">
          <p className="text-xs text-blue-600 leading-relaxed font-medium">
            * Lưu ý: Mỗi tài khoản chỉ có thể liên kết một thẻ ngân hàng. Nếu cần thay đổi thông tin liên kết vui lòng liên hệ bộ phận hỗ trợ trực tuyến 24/7.
          </p>
        </div>
      </div>
    </div>
  );
};

export default BankLink;
