import React from 'react';
import { ChevronLeft } from 'lucide-react';

interface PlatformIntroProps {
  onBack: () => void;
}

const PlatformIntro: React.FC<PlatformIntroProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-[#fffdf6] font-sans flex flex-col items-center">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">Giới thiệu nền tảng</h1>
        <div className="w-8" />
      </div>

      {/* Content */}
      <div className="w-full p-6 space-y-8 overflow-y-auto">
        <section>
          <p className="text-gray-800 font-medium text-base mb-6">
            Giới thiệu Phương pháp lợi nhuận
          </p>
        </section>

        <section className="space-y-4">
          <p className="text-gray-900 font-bold text-sm leading-relaxed uppercase">
            PHƯƠNG PHÁP A: DỰA TRÊN CẤP ĐỘ TÀI KHOẢN CỦA BẠN, CHÚNG TÔI SỬ DỤNG THUẬT TOÁN THÔNG MINH AI ĐỂ TỰ ĐỘNG KHỚP SẮP SỐ LƯỢNG ĐƠN HÀNG VÀ TỶ LỆ LỢI NHUẬN TƯƠNG ỨNG VỚI SỐ LƯỢNG ĐƠN HÀNG CÓ THỂ GIAO DỊCH TRONG MỘT NGÀY
          </p>
        </section>

        <section className="space-y-6">
          <p className="text-gray-800 font-medium text-sm">Ví dụ:</p>
          
          <p className="text-gray-800 font-medium text-sm leading-relaxed">
            Thuật toán đề xuất thông minh AI hàng ngày của TÀI KHOẢN THƯỜNG tự động khớp lệnh của bạn và giúp bạn kiếm được 3% hoa hồng cho đơn hàng.
          </p>

          <p className="text-gray-800 font-medium text-sm leading-relaxed">
            Thuật toán đề xuất thông minh AI hàng ngày của TÀI KHOẢN BẠCH KIM tự động khớp lệnh với 2 lệnh và kiếm được 5% hoa hồng
          </p>

          <p className="text-gray-800 font-medium text-sm leading-relaxed">
            Thuật toán đề xuất thông minh AI hàng ngày của TÀI KHOẢN DAIMOND tự động khớp lệnh với 3 lệnh và kiếm được 7% hoa hồng
          </p>

          <p className="text-gray-800 font-medium text-sm leading-relaxed">
            Thuật toán đề xuất thông minh AI hàng ngày của TÀI KHOẢN CHỮ KÝ tự động khớp lệnh với 4 lệnh và kiếm được 9% hoa hồng.
          </p>

          <p className="text-gray-800 font-medium text-sm leading-relaxed">
            Thuật toán đề xuất thông minh AI hàng ngày của TÀI KHOẢN RIÊNG tự động khớp lệnh với 5 lệnh và kiếm được 10% hoa hồng.
          </p>
        </section>

        <section className="space-y-4 pt-4">
          <p className="text-gray-900 font-medium text-sm">
            Làm thế nào để tôi có thể trở thành VIP?
          </p>
          <p className="text-gray-800 font-medium text-sm">
            Bạn phải hoàn thành hai lệnh để đủ điều kiện nâng cấp VIP.
          </p>
        </section>

        <section className="space-y-2 pt-4">
          <p className="text-gray-900 font-medium text-sm">
            Chế độ B: Kết hợp các lệnh
          </p>
          <p className="text-gray-900 font-medium text-sm">
            Tạo lệnh với tỷ lệ hoa hồng
          </p>
        </section>
      </div>
    </div>
  );
};

export default PlatformIntro;
