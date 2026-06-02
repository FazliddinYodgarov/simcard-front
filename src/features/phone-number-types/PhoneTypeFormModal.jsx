import { memo, useEffect, useState, useCallback } from 'react';
import { Phone, X, RefreshCw, Save } from 'lucide-react';
import { EMPTY_FORM } from './constants';

/**
 * Create / Edit modal. Form holati shu komponent ichida izolyatsiya qilingan —
 * input terish sahifa yoki jadvalni qayta render qilmaydi.
 * `memo` bilan o'ralgan; faqat open/editData/isSaving o'zgarsa render bo'ladi.
 */
function PhoneTypeFormModal({ open, editData, isSaving, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!open) return;
    setForm(editData ? { name: editData.name || '' } : EMPTY_FORM);
  }, [open, editData]);

  const handleChange = useCallback((e) => {
    const { value } = e.target;
    setForm({ name: value });
  }, []);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      onSave(form);
    },
    [form, onSave]
  );

  if (!open) return null;
  const isEdit = !!editData;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center">
              <Phone size={16} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              {isEdit ? 'Turni tahrirlash' : "Yangi tur qo'shish"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="px-6 py-5">
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-slate-400 mb-1.5 uppercase tracking-wide">
                Tur nomi <span className="text-red-500">*</span>
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Hisoblagich, Korporativ, ASKUE..."
                required
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex gap-3 px-6 py-4 border-t border-gray-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {isSaving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
              {isEdit ? 'Saqlash' : "Qo'shish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default memo(PhoneTypeFormModal);
