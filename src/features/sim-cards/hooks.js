// ============================================================
// SIM Cards — React Query hooks
// Server-side pagination/filter/search; create/update (file bilan);
// delete; va file yuklab olish (blob yoki JSON xatolik).
// ============================================================
import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { simCardsApi } from './api';

export const SIM_CARDS_KEY = ['sim-cards'];

const apiError = (e, fallback) =>
  e?.response?.data?.error || e?.response?.data?.message || e?.message || fallback;

/** Ro'yxat — server-side pagination + filter + search. */
export function useSimCards(params) {
  return useQuery({
    queryKey: [...SIM_CARDS_KEY, params],
    queryFn: () => simCardsApi.getAll(params),
    placeholderData: keepPreviousData, // sahifa/filtr almashganda silliq o'tish (v5)
    staleTime: 15_000,
  });
}

/** Bitta SIM karta (details modal). */
export function useSimCard(id, enabled) {
  return useQuery({
    queryKey: [...SIM_CARDS_KEY, 'detail', id],
    queryFn: () => simCardsApi.getById(id),
    select: (res) => res?.data ?? res,
    enabled: !!id && !!enabled,
    staleTime: 15_000,
  });
}

/** Dashboard statistikasi (KPI + operator/tur bo'yicha). */
export function useSimDashboard() {
  return useQuery({
    queryKey: [...SIM_CARDS_KEY, 'dashboard'],
    queryFn: simCardsApi.getDashboard,
    select: (res) => res?.data ?? res,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

/** Xodimga biriktirilgan barcha SIM kartalar (Xodimlar sahifasidagi modal uchun). */
export function useEmployeeSimCards(employeeId, enabled) {
  return useQuery({
    queryKey: [...SIM_CARDS_KEY, 'employee', employeeId],
    queryFn: () => simCardsApi.getByEmployee(employeeId),
    select: (res) => res?.data ?? (Array.isArray(res) ? res : []),
    enabled: !!employeeId && !!enabled,
    staleTime: 15_000,
  });
}

/** Create / Update (file bilan) / Delete mutatsiyalari. */
export function useSimCardMutations() {
  const qc = useQueryClient();
  const invalidate = useCallback(
    () => qc.invalidateQueries({ queryKey: SIM_CARDS_KEY }),
    [qc]
  );

  const create = useMutation({
    mutationFn: ({ form, file }) => simCardsApi.create(form, file),
    onSuccess: () => { toast.success("SIM karta qo'shildi!"); invalidate(); },
    onError: (e) => toast.error(apiError(e, "Qo'shishda xatolik")),
  });

  const update = useMutation({
    mutationFn: ({ id, form, file }) => simCardsApi.update(id, form, file),
    onSuccess: () => { toast.success('SIM karta yangilandi!'); invalidate(); },
    onError: (e) => toast.error(apiError(e, 'Yangilashda xatolik')),
  });

  const remove = useMutation({
    mutationFn: (id) => simCardsApi.remove(id),
    onSuccess: () => { toast.success("SIM karta o'chirildi!"); invalidate(); },
    onError: (e) => toast.error(apiError(e, "O'chirishda xatolik")),
  });

  return { create, update, remove };
}

function triggerDownload(url, fileName) {
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Faylni ochish — PDF bo'lsa yangi tabda ochadi, aks holda yuklab oladi. */
export function useDownloadFile() {
  return useMutation({
    mutationFn: async ({ id, fileName }) => {
      const res = await simCardsApi.downloadFile(id);
      const blob = res.data;

      // File biriktirilmagan bo'lsa server JSON qaytaradi.
      if (blob.type && blob.type.includes('application/json')) {
        const text = await blob.text();
        let msg = "Bu SIM karta uchun file biriktirilmagan";
        try { msg = JSON.parse(text).error || msg; } catch { /* ignore */ }
        throw new Error(msg);
      }

      const isPdf = (blob.type && blob.type.includes('pdf')) || /\.pdf$/i.test(fileName || '');

      if (isPdf) {
        // PDF -> application/pdf turi bilan yangi tabda ochamiz (inline ko'rinish)
        const pdfBlob = blob.type === 'application/pdf' ? blob : new Blob([blob], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(pdfBlob);
        const win = window.open(url, '_blank');
        if (win) {
          setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
        } else {
          // Popup bloklangan bo'lsa -> yuklab olishga qaytamiz
          triggerDownload(url, fileName || `sim-card-${id}.pdf`);
          window.URL.revokeObjectURL(url);
        }
      } else {
        const url = window.URL.createObjectURL(blob);
        triggerDownload(url, fileName || `sim-card-${id}`);
        window.URL.revokeObjectURL(url);
      }
      return true;
    },
    onError: (e) => toast.error(e.message || "Faylni ochib bo'lmadi"),
  });
}
