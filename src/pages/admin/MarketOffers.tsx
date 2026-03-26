import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2, RefreshCw, X, ChevronDown, ChevronUp } from 'lucide-react';
import { marketOffersApi, type MarketOffer } from '../../lib/api';

const emptyOffer = (): Omit<MarketOffer, 'id'> => ({
  email: '',
  countdown: '08:00:00',
  unitPrice: 0,
  quantity: 0,
  available: 0,
  minLimit: 50,
  maxLimit: 500,
  percentage: '+0.00%',
});

const MarketOffers: React.FC = () => {
  const [offers, setOffers] = useState<MarketOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newOffer, setNewOffer] = useState<Omit<MarketOffer, 'id'>>(emptyOffer());
  const [createCount, setCreateCount] = useState(1);
  const [adding, setAdding] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const load = async () => {
    try {
      setError('');
      const res = await marketOffersApi.list();
      setOffers(res.offers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cannot load market offers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const notify = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };

  const handleFieldChange = (id: string, field: keyof Omit<MarketOffer, 'id'>, raw: string) => {
    const numFields: Array<keyof MarketOffer> = ['unitPrice', 'quantity', 'available', 'minLimit', 'maxLimit'];
    const value = numFields.includes(field as keyof MarketOffer) ? (raw === '' ? 0 : Number(raw)) : raw;
    setOffers((prev) => prev.map((o) => (o.id === id ? { ...o, [field]: value } : o)));
  };

  const handleSave = async (offer: MarketOffer) => {
    try {
      setSavingId(offer.id);
      setError('');
      const res = await marketOffersApi.update(offer.id, {
        email: offer.email,
        countdown: offer.countdown,
        unitPrice: offer.unitPrice,
        quantity: offer.quantity,
        available: offer.available,
        minLimit: offer.minLimit,
        maxLimit: offer.maxLimit,
        percentage: offer.percentage,
      });
      setOffers((prev) => prev.map((o) => (o.id === offer.id ? res.offer : o)));
      notify(`✓ 报价 ${offer.email} 已保存`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSavingId('');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('确认删除该报价？')) return;
    try {
      setDeletingId(id);
      await marketOffersApi.remove(id);
      setOffers((prev) => prev.filter((o) => o.id !== id));
      notify('✓ 报价已删除');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeletingId('');
    }
  };

  const handleAdd = async () => {
    if (!newOffer.email.trim()) {
      setError('请填写邮箱/显示名称');
      return;
    }
    try {
      setAdding(true);
      setError('');
      const count = Math.min(Math.max(createCount, 1), 20);
      const created: MarketOffer[] = [];

      for (let index = 0; index < count; index += 1) {
        const suffix = count > 1 ? ` #${index + 1}` : '';
        const payload = {
          ...newOffer,
          email: `${newOffer.email}${suffix}`,
        };
        const res = await marketOffersApi.create(payload);
        created.push(res.offer);
      }

      setOffers((prev) => [...prev, ...created]);
      setNewOffer(emptyOffer());
      setCreateCount(1);
      setShowAddForm(false);
      notify(`✓ 已添加 ${count} 条报价`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Add failed');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-800">交易大厅报价管理</h3>
          <p className="text-sm text-slate-500">管理前端"卖给商家"页面显示的报价列表，支持多开、编辑和删除。</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setLoading(true); void load(); }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw size={14} />
            刷新
          </button>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
          >
            <Plus size={15} />
            添加报价
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Add form */}
      {showAddForm && (
        <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/30 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-blue-700">新增报价</p>
            <button onClick={() => { setShowAddForm(false); setNewOffer(emptyOffer()); }}
              className="text-slate-400 hover:text-slate-600">
              <X size={18} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="显示名称 / 邮箱" value={newOffer.email}
              onChange={(v) => setNewOffer((p) => ({ ...p, email: v }))} placeholder="adva******us@sina.com" />
            <Field label="倒计时" value={newOffer.countdown}
              onChange={(v) => setNewOffer((p) => ({ ...p, countdown: v }))} placeholder="08:00:00" />
            <Field label="涨幅 %" value={newOffer.percentage}
              onChange={(v) => setNewOffer((p) => ({ ...p, percentage: v }))} placeholder="+10.24%" />
            <Field label="单价 (Đơn giá)" type="number" value={String(newOffer.unitPrice)}
              onChange={(v) => setNewOffer((p) => ({ ...p, unitPrice: Number(v) }))} />
            <Field label="总量 USDT (Số lượng)" type="number" value={String(newOffer.quantity)}
              onChange={(v) => setNewOffer((p) => ({ ...p, quantity: Number(v) }))} />
            <Field label="可用 USDT (Khả dụng)" type="number" value={String(newOffer.available)}
              onChange={(v) => setNewOffer((p) => ({ ...p, available: Number(v) }))} />
            <Field label="最小限额 (USDT)" type="number" value={String(newOffer.minLimit)}
              onChange={(v) => setNewOffer((p) => ({ ...p, minLimit: Number(v) }))} />
            <Field label="最大限额 (USDT)" type="number" value={String(newOffer.maxLimit)}
              onChange={(v) => setNewOffer((p) => ({ ...p, maxLimit: Number(v) }))} />
            <Field label="开几个（批量新增）" type="number" value={String(createCount)}
              onChange={(v) => setCreateCount(Number(v || '1'))} />
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => void handleAdd()}
              disabled={adding}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-60 transition-colors"
            >
              <Plus size={15} />
              {adding ? '添加中…' : '确认添加'}
            </button>
          </div>
        </div>
      )}

      {/* Offer list */}
      {loading ? (
        <div className="rounded-xl bg-white p-8 text-center text-slate-400 shadow-sm border border-slate-200">
          <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent mb-3" />
          <p className="text-sm">加载中…</p>
        </div>
      ) : offers.length === 0 ? (
        <div className="rounded-xl bg-white p-10 text-center text-slate-400 shadow-sm border border-slate-200">
          <p className="text-sm">暂无报价，点击"添加报价"新建。</p>
        </div>
      ) : (
        <div className="space-y-3">
          {offers.map((offer, idx) => {
            const expanded = expandedId === offer.id;
            return (
              <div key={offer.id} className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                {/* Row header (always visible) */}
                <div
                  className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-slate-50 transition-colors"
                  onClick={() => setExpandedId(expanded ? null : offer.id)}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-600">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 truncate">{offer.email}</p>
                    <p className="text-xs text-slate-400">
                      单价 {offer.unitPrice.toLocaleString()} · 限额 {offer.minLimit}–{offer.maxLimit} USDT · 倒计时 {offer.countdown}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-green-600 shrink-0">{offer.percentage}</span>
                  {expanded ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
                </div>

                {/* Expanded edit form */}
                {expanded && (
                  <div className="border-t border-slate-100 px-5 py-5 space-y-5 bg-slate-50/40">
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                      <Field label="显示名称 / 邮箱" value={offer.email}
                        onChange={(v) => handleFieldChange(offer.id, 'email', v)} />
                      <Field label="倒计时" value={offer.countdown}
                        onChange={(v) => handleFieldChange(offer.id, 'countdown', v)} placeholder="hh:mm:ss" />
                      <Field label="涨幅 %" value={offer.percentage}
                        onChange={(v) => handleFieldChange(offer.id, 'percentage', v)} />
                      <Field label="单价 (Đơn giá)" type="number" value={String(offer.unitPrice)}
                        onChange={(v) => handleFieldChange(offer.id, 'unitPrice', v)} />
                      <Field label="总量 USDT" type="number" value={String(offer.quantity)}
                        onChange={(v) => handleFieldChange(offer.id, 'quantity', v)} />
                      <Field label="可用 USDT" type="number" value={String(offer.available)}
                        onChange={(v) => handleFieldChange(offer.id, 'available', v)} />
                      <Field label="最小限额" type="number" value={String(offer.minLimit)}
                        onChange={(v) => handleFieldChange(offer.id, 'minLimit', v)} />
                      <Field label="最大限额" type="number" value={String(offer.maxLimit)}
                        onChange={(v) => handleFieldChange(offer.id, 'maxLimit', v)} />
                    </div>
                    <div className="flex justify-between items-center pt-1">
                      <button
                        onClick={() => void handleDelete(offer.id)}
                        disabled={deletingId === offer.id}
                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-500 hover:bg-red-100 disabled:opacity-60 transition-colors"
                      >
                        <Trash2 size={14} />
                        {deletingId === offer.id ? '删除中…' : '删除'}
                      </button>
                      <button
                        onClick={() => void handleSave(offer)}
                        disabled={savingId === offer.id}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-500 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-60 transition-colors"
                      >
                        <Save size={14} />
                        {savingId === offer.id ? '保存中…' : '保存'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}
const Field: React.FC<FieldProps> = ({ label, value, onChange, placeholder, type = 'text' }) => (
  <div className="space-y-1.5">
    <label className="text-xs font-medium text-slate-600">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
    />
  </div>
);

export default MarketOffers;
