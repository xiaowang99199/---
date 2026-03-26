import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw, Save, Upload, X, QrCode, Wallet, Clock } from 'lucide-react';
import { walletApi, type DepositNetworkConfig } from '../../lib/api';

const AdminSettings: React.FC = () => {
  const [networks, setNetworks] = useState<DepositNetworkConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const loadNetworks = async () => {
    try {
      setError('');
      const response = await walletApi.getDepositNetworks();
      setNetworks(response.networks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cannot load deposit configuration');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadNetworks();
  }, []);

  const handleChange = (id: string, field: 'label' | 'address' | 'qrCode', value: string) => {
    setNetworks((current) =>
      current.map((network) => (network.id === id ? { ...network, [field]: value } : network)),
    );
  };

  const handleImageUpload = (id: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      handleChange(id, 'qrCode', base64);
    };
    reader.readAsDataURL(file);
  };

  const handleFileDrop = (id: string, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleImageUpload(id, file);
    }
  };

  const handleSave = async (network: DepositNetworkConfig) => {
    try {
      setSavingId(network.id);
      setError('');
      setMessage('');
      const response = await walletApi.updateDepositNetwork(network.id, {
        label: network.label,
        address: network.address,
        qrCode: network.qrCode,
      });
      setNetworks((current) =>
        current.map((entry) => (entry.id === network.id ? response.network : entry)),
      );
      setMessage(`✓ ${response.network.label} 已保存成功`);
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cannot save deposit configuration');
    } finally {
      setSavingId('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">充值配置</h3>
          <p className="text-sm text-slate-500">管理前端充值页面显示的钱包地址与收款二维码。</p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            void loadNetworks();
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <RefreshCw size={15} />
          刷新
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          <span className="mt-0.5 shrink-0">✕</span>
          <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="flex items-start gap-3 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{message}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-slate-400 shadow-sm border border-slate-200">
          <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent mb-3" />
          <p className="text-sm">加载充值配置中…</p>
        </div>
      ) : (
        <div className="space-y-6">
          {networks.map((network) => (
            <div key={network.id} className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              {/* Card header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                    <Wallet size={18} />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{network.id.toUpperCase()} 网络</p>
                    <p className="flex items-center gap-1 text-xs text-slate-400">
                      <Clock size={11} />
                      最后更新：{network.updatedAt}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => void handleSave(network)}
                  disabled={savingId === network.id}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 active:scale-[0.98] transition-all disabled:opacity-60"
                >
                  <Save size={15} />
                  {savingId === network.id ? '保存中…' : '保存'}
                </button>
              </div>

              <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: text fields */}
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">显示名称</label>
                    <input
                      value={network.label}
                      onChange={(e) => handleChange(network.id, 'label', e.target.value)}
                      placeholder="如：TRC20 (USDT)"
                      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-slate-700">收款钱包地址</label>
                    <textarea
                      value={network.address}
                      onChange={(e) => handleChange(network.id, 'address', e.target.value)}
                      rows={3}
                      placeholder="请粘贴钱包地址…"
                      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    />
                    <p className="text-xs text-slate-400">此地址将显示在用户充值页面，请仔细核对。</p>
                  </div>
                </div>

                {/* Right: QR upload */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-slate-700">收款二维码</label>
                    {network.qrCode && (
                      <button
                        onClick={() => handleChange(network.id, 'qrCode', '')}
                        className="flex items-center gap-1 text-xs text-red-400 hover:text-red-600 transition-colors"
                      >
                        <X size={13} /> 删除图片
                      </button>
                    )}
                  </div>

                  {network.qrCode ? (
                    /* Preview */
                    <div className="relative flex flex-col items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <img
                        src={network.qrCode}
                        alt={`${network.label} QR code`}
                        className="h-44 w-44 rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
                      />
                      <button
                        onClick={() => fileInputRefs.current[network.id]?.click()}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        <Upload size={14} /> 更换图片
                      </button>
                      <input
                        ref={(el) => { fileInputRefs.current[network.id] = el; }}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(network.id, file);
                          e.target.value = '';
                        }}
                      />
                    </div>
                  ) : (
                    /* Upload zone */
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleFileDrop(network.id, e)}
                      onClick={() => fileInputRefs.current[network.id]?.click()}
                      className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all group"
                    >
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-400 group-hover:text-blue-500 group-hover:border-blue-200 transition-colors shadow-sm">
                        <QrCode size={26} />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium text-slate-600 group-hover:text-blue-600">点击或拖拽上传二维码</p>
                        <p className="mt-1 text-xs text-slate-400">支持 PNG、JPG、WEBP 等格式</p>
                      </div>
                      <input
                        ref={(el) => { fileInputRefs.current[network.id] = el; }}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(network.id, file);
                          e.target.value = '';
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminSettings;