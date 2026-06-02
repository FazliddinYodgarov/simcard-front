// ============================================================
// Mobile Operators — React Query hooks
// Bitta ro'yxat so'rovi + create/update/delete mutatsiyalari.
// Ro'yxat to'liq keladi ({ total, success, data }) — qidiruv va
// sahifalash client-side bajariladi (ortiqcha so'rov va re-render yo'q).
// ============================================================
import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { operatorsApi } from './api';

export const OPERATORS_KEY = ['mobile-operators'];

// Stable `select` — { total, success, data } -> data massivi.
const selectList = (res) =>
  res?.data ?? res?.list ?? (Array.isArray(res) ? res : []);

/** Barcha operatorlarni bitta marta yuklaydi. */
export function useOperators() {
  return useQuery({
    queryKey: OPERATORS_KEY,
    queryFn: operatorsApi.getAll,
    select: selectList,
    staleTime: 30_000,
  });
}

/** Bitta operatorni id bo'yicha yuklaydi (details modal uchun). */
export function useOperator(id, enabled) {
  return useQuery({
    queryKey: [...OPERATORS_KEY, id],
    queryFn: () => operatorsApi.getById(id),
    select: (res) => res?.data ?? res,
    enabled: !!id && !!enabled,
    staleTime: 30_000,
  });
}

/** Create / Update / Delete mutatsiyalari + invalidatsiya. */
export function useOperatorMutations({ onMutated } = {}) {
  const qc = useQueryClient();

  const invalidate = useCallback(() => {
    qc.invalidateQueries({ queryKey: OPERATORS_KEY });
    onMutated?.();
  }, [qc, onMutated]);

  const create = useMutation({
    mutationFn: (form) => operatorsApi.create(form),
    onSuccess: () => { toast.success("Operator qo'shildi!"); invalidate(); },
    onError: (e) => toast.error(e.response?.data?.message || "Qo'shishda xatolik"),
  });

  const update = useMutation({
    mutationFn: ({ id, form }) => operatorsApi.update(id, form),
    onSuccess: () => { toast.success('Operator yangilandi!'); invalidate(); },
    onError: (e) => toast.error(e.response?.data?.message || 'Yangilashda xatolik'),
  });

  const remove = useMutation({
    mutationFn: (id) => operatorsApi.remove(id),
    onSuccess: () => { toast.success("Operator o'chirildi!"); invalidate(); },
    onError: (e) => toast.error(e.response?.data?.message || "O'chirishda xatolik"),
  });

  return { create, update, remove };
}
