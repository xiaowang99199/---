import React, { useState } from 'react';
import { ChevronLeft, Camera, Upload, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { kycApi, type AppUser } from '../lib/api';
import { getStoredUser, updateStoredUser } from '../lib/session';

interface KYCUploadProps {
  onBack: () => void;
  onSuccess?: (user?: AppUser) => void;
}

const KYCUpload: React.FC<KYCUploadProps> = ({ onBack, onSuccess }) => {
  const { t } = useLanguage();
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, side: 'front' | 'back') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (side === 'front') setFrontImage(reader.result as string);
        else setBackImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!frontImage || !backImage) {
      return;
    }

    const currentUser = getStoredUser();
    if (!currentUser) {
      setError('Please log in again');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const response = await kycApi.submit({
        userId: currentUser.id,
        documentType: 'id_card',
        documentNumber: `DOC-${Date.now()}`,
        frontImage,
        backImage,
      });

      updateStoredUser(response.user);
      setIsSuccess(true);
      onSuccess?.(response.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'KYC submit failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center space-y-6 animate-in fade-in duration-500">
        <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center text-green-500 animate-bounce">
          <CheckCircle2 size={60} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-gray-800">{t('upload_success')}</h2>
          <p className="text-gray-500">{t('kyc_status')}</p>
        </div>
        <button 
          onClick={onBack}
          className="w-full max-w-xs py-4 bg-blue-500 text-white font-bold rounded-full shadow-lg shadow-blue-100"
        >
          {t('confirm')}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      {/* Header */}
      <div className="w-full flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
        <button onClick={onBack} className="p-1">
          <ChevronLeft size={24} className="text-gray-600" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">{t('upload_id_card')}</h1>
        <div className="w-8" />
      </div>

      <div className="flex-1 p-6 space-y-8 overflow-y-auto">
        {/* Front Side */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-gray-700">{t('upload_id_front')}</h2>
          <label className="block">
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={(e) => handleImageChange(e, 'front')}
            />
            <div 
              className="relative aspect-[1.6/1] bg-white rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center overflow-hidden cursor-pointer active:scale-[0.98] transition-all hover:border-blue-300 group"
            >
              {frontImage ? (
                <img src={frontImage} alt="front" className="w-full h-full object-cover" />
              ) : (
                <>
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 mb-2 group-hover:scale-110 transition-transform">
                    <Camera size={32} />
                  </div>
                  <p className="text-xs text-gray-400 font-medium">{t('upload_id_front')}</p>
                </>
              )}
            </div>
          </label>
        </div>

        {/* Back Side */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-gray-700">{t('upload_id_back')}</h2>
          <label className="block">
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={(e) => handleImageChange(e, 'back')}
            />
            <div 
              className="relative aspect-[1.6/1] bg-white rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center overflow-hidden cursor-pointer active:scale-[0.98] transition-all hover:border-blue-300 group"
            >
              {backImage ? (
                <img src={backImage} alt="back" className="w-full h-full object-cover" />
              ) : (
                <>
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 mb-2 group-hover:scale-110 transition-transform">
                    <Camera size={32} />
                  </div>
                  <p className="text-xs text-gray-400 font-medium">{t('upload_id_back')}</p>
                </>
              )}
            </div>
          </label>
        </div>

        <div className="pt-8 pb-4">
          {error && (
            <div className="mb-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-500">
              {error}
            </div>
          )}
          <button
            onClick={handleSubmit}
            disabled={!frontImage || !backImage || isSubmitting}
            className={`w-full py-4 rounded-full font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 ${
              frontImage && backImage && !isSubmitting
                ? "bg-blue-500 text-white shadow-blue-100 active:scale-95"
                : "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
            }`}
          >
            {isSubmitting ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Upload size={20} />
                {t('submit_audit')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default KYCUpload;
