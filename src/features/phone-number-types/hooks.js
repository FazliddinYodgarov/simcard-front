// ============================================================
// Phone Number Types — React Query hooks
// Ro'yxat to'liq keladi ({ total, data, success }) — qidiruv va sahifalash
// client-side bajariladi (ortiqcha so'rov va re-render yo'q).
// ============================================================
import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { typesApi } from './api';

export const TYPES_KEY = ['phone-number-types'];

// Stable `select` — { total, data, success } -> data massivi.
const selectList = (res) =>
  res?.data ?? res?.list ?? (Array.isArray(res) ? res : []);

/** Barcha turlarni bitta marta yuklaydi. */
export function useTypes() {
  return useQuery({
    queryKey: TYPES_KEY,
    queryFn: typesApi.getAll,
    select: selectList,
    staleTime: 30_000,
  });
}

/** Create / Update / Delete mutatsiyalari + invalidatsiya. */
export function useTypeMutations() {
  const qc = useQueryClient();

  const invalidate = useCallback(
    () => qc.invalidateQueries({ queryKey: TYPES_KEY }),
    [qc]
  );

  const create = useMutation({
    mutationFn: (form) => typesApi.create(form),
    onSuccess: () => { toast.success("Tur qo'shildi!"); invalidate(); },
    onError: (e) => toast.error(e.response?.data?.message || "Qo'shishda xatolik"),
  });

  const update = useMutation({
    mutationFn: ({ id, form }) => typesApi.update(id, form),
    onSuccess: () => { toast.success('Tur yangilandi!'); invalidate(); },
    onError: (e) => toast.error(e.response?.data?.message || 'Yangilashda xatolik'),
  });

  const remove = useMutation({
    mutationFn: (id) => typesApi.remove(id),
    onSuccess: () => { toast.success("Tur o'chirildi!"); invalidate(); },
    onError: (e) => toast.error(e.response?.data?.message || "O'chirishda xatolik"),
  });

  return { create, update, remove };
}
