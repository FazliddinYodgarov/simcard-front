import { memo, useEffect, useState, useCallback, useMemo } from 'react';
import { CreditCard, X, RefreshCw, Save, Upload, Paperclip } from 'lucide-react';
import toast from 'react-hot-toast';
import { EMPTY_FORM, FILE_ACCEPT } from './constants';
import EmployeePicker from './EmployeePicker';

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 outline-none focus:border-indigo-500 transition-colors';
const labelCls =
  'block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wide';

/**
 * Create / Edit modal. Butun form holati shu komponentda izolyatsiya qilingan —
 * inputlarni terish sahifa yoki jadvalni qayta render qilmaydi. EmployeePicker
 * memo qilingan va unga uzatilgan `value`/`onChange` barqaror, shuning uchun
 * boshqa maydonlarni terishda u qayta render bo'lmaydi.
 */
function SimCardFormModal({ open, editData, isSaving, operators, types, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);

  useEffect(() => {
    if (!open) return;
    setFile(null);
    setForm(
      editData
        ? {
            employeeId: editData.employeeId || '',
            employeeName: editData.employeeFullName || '',
            employeePhoto: editData.employeePhoto || null,
            operatorId: editData.operatorId || '',
            typeId: editData.typeId || '',
            phoneNumber: editData.phoneNumber || '',
            tariff: editData.tariff || '',
            roamingInternet: editData.roamingInternet || '',
            subscriptionFee: editData.subscriptionFee ?? '',
            isActive: editData.isActive ?? true,
            startDate: editData.startDate || '',
            expirationDate: editData.expirationDate || '',
            description: editData.description || '',
          }
        : EMPTY_FORM
    );
  }, [open, editData]);

  const setField = useCallback((name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }, []);

  // EmployeePicker barqaror props (memo buzilmasligi uchun).
  const employeeValue = useMemo(
    () => (form.employeeId ? { id: form.employeeId, name: form.employeeName, photo: form.employeePhoto } : null),
    [form.employeeId, form.employeeName, form.employeePhoto]
  );

  const handleEmployee = useCallback((emp) => {
    setForm((prev) => ({
      ...prev,
      employeeId: emp?.id || '',
      employeeName: emp?.name || '',
      employeePhoto: emp?.photo || null,
    }));
  }, []);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (!form.employeeId) return toast.error('Xodimni tanlang');
      if (!form.operatorId) return toast.error('Operatorni tanlang');
      if (!form.typeId) return toast.error('Telefon raqami turini tanlang');
      onSave({ form, file });
    },
    [form, file, onSave]
  );

  if (!open) return null;
  const isEdit = !!editData;
  const existingFileName = editData?.fileName;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative w-full bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 flex flex-col"
        style={{ maxWidth: 1340, maxHeight: '94vh' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center">
              <CreditCard size={16} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              {isEdit ? 'SIM kartani tahrirlash' : "Yangi SIM karta qo'shish"}
            </h2>
          </div>
          <button type="button" onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
            <X size={17} />
          </button>
        </div>

        {/* Body: employee picker (left) + fields (right) */}
        <div className="flex flex-col lg:flex-row flex-1 overflow-hidden min-h-0">
          {/* Left: employee */}
          <div className="lg:w-[620px] flex-shrink-0 border-b lg:border-b-0 lg:border-r border-gray-100 dark:border-slate-800 p-3 flex flex-col">
            <label className={labelCls}>Xodim <span className="text-red-500">*</span></label>
            <div className="flex-1 min-h-[260px] lg:min-h-0">
              <EmployeePicker value={employeeValue} onChange={handleEmployee} />
            </div>
          </div>

          {/* Right: fields */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Operator */}
              <div>
                <label className={labelCls}>Operator <span className="text-red-500">*</span></label>
                <select name="operatorId" value={form.operatorId} onChange={handleChange} className={`${inputCls} cursor-pointer`}>
                  <option value="">— Tanlang —</option>
                  {operators.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
              </div>
              {/* Type */}
              <div>
                <label className={labelCls}>Telefon raqami turi <span className="text-red-500">*</span></label>
                <select name="typeId" value={form.typeId} onChange={handleChange} className={`${inputCls} cursor-pointer`}>
                  <option value="">— Tanlang —</option>
                  {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              {/* Phone */}
              <div>
                <label className={labelCls}>Telefon raqami</label>
                <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange} placeholder="+998901234567" className={`${inputCls} font-mono`} />
              </div>
              {/* Subscription fee */}
              <div>
                <label className={labelCls}>Abonent to'lovi</label>
                <input name="subscriptionFee" value={form.subscriptionFee} onChange={handleChange} type="number" step="0.01" min="0" placeholder="75000" className={`${inputCls} font-mono`} />
              </div>
              {/* Tariff */}
              <div>
                <label className={labelCls}>Tarif</label>
                <input name="tariff" value={form.tariff} onChange={handleChange} placeholder="Corporate 200" className={inputCls} />
              </div>
              {/* Roaming */}
              <div>
                <label className={labelCls}>Roaming internet</label>
                <input name="roamingInternet" value={form.roamingInternet} onChange={handleChange} placeholder="—" className={inputCls} />
              </div>
              {/* Start date */}
              <div>
                <label className={labelCls}>Boshlanish sanasi</label>
                <input name="startDate" value={form.startDate} onChange={handleChange} type="date" className={`${inputCls} cursor-pointer`} />
              </div>
              {/* Expiration date */}
              <div>
                <label className={labelCls}>Tugash sanasi</label>
                <input name="expirationDate" value={form.expirationDate} onChange={handleChange} type="date" className={`${inputCls} cursor-pointer`} />
              </div>
            </div>

            {/* isActive toggle */}
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
              <span className="text-sm font-medium text-gray-700 dark:text-slate-300">Aktiv holati</span>
              <button type="button" onClick={() => setField('isActive', !form.isActive)}
                className={`relative w-12 h-6 rounded-full transition-colors ${form.isActive ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-slate-600'}`}>
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${form.isActive ? 'translate-x-6' : ''}`} />
              </button>
            </div>

            {/* Description */}
            <div>
              <label className={labelCls}>Tavsif</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows={2} placeholder="Qo'shimcha ma'lumot..." className={`${inputCls} resize-none`} />
            </div>

            {/* File upload */}
            <div>
              <label className={labelCls}>Biriktirilgan fayl (PDF, DOC, JPG, PNG)</label>
              <label className="flex items-center gap-3 px-3.5 py-3 rounded-xl border border-dashed border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 cursor-pointer transition-colors">
                <Upload size={18} className="text-indigo-500 flex-shrink-0" />
                <span className="text-xs text-gray-600 dark:text-slate-300 truncate flex-1">
                  {file ? file.name : (existingFileName ? `Joriy: ${existingFileName} (almashtirish uchun tanlang)` : 'Fayl tanlash uchun bosing...')}
                </span>
                <input type="file" accept={FILE_ACCEPT} onChange={(e) => setFile(e.target.files?.[0] || null)} className="hidden" />
              </label>
              {file && (
                <button type="button" onClick={() => setFile(null)}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-red-500 hover:underline">
                  <X size={11} /> Tanlangan faylni olib tashlash
                </button>
              )}
              {!file && existingFileName && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-gray-400">
                  <Paperclip size={11} /> Yangi fayl tanlamasangiz, joriy fayl saqlanadi
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-gray-100 dark:border-slate-800 flex-shrink-0">
          <button type="button" onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
            Bekor qilish
          </button>
          <button type="submit" disabled={isSaving}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
            {isSaving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
            {isEdit ? 'Saqlash' : "Qo'shish"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default memo(SimCardFormModal);
