import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  PhoneTypeToolbar,
  PhoneTypeTable,
  Pagination,
  PhoneTypeFormModal,
  DeletePhoneTypeModal,
  useTypes,
  useTypeMutations,
  DEFAULT_PAGE_SIZE,
} from '../features/phone-number-types';

const EMPTY = [];

/**
 * Telefon raqami turlari — CRUD sahifasi.
 *
 * Orkestrator: faqat holatni va child komponentlar o'rtasidagi simlarni
 * boshqaradi. UI bo'laklari `features/phone-number-types` ichida memo qilingan
 * komponentlarga ajratilgan.
 *
 * Optimizatsiyalar (SIM kartalar sahifasidagi kabi):
 *  - Ro'yxat bitta marta yuklanadi; qidiruv/sahifalash client-side (useMemo).
 *  - Jadval/qator/sahifalash `memo`; callbacklar `useCallback` bilan barqaror.
 *  - Qidiruv inputi va form holati o'z komponentlarida izolyatsiya qilingan.
 */
export default function PhoneNumberTypesPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(DEFAULT_PAGE_SIZE);

  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading, isError, isFetching, refetch } = useTypes();
  const types = data ?? EMPTY;

  const { create, update, remove } = useTypeMutations();

  /* ── Derived: client-side filter + pagination ─────────── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return types;
    return types.filter((t) => t.name && t.name.toLowerCase().includes(q));
  }, [types, search]);

  const total = filtered.length;

  // Sahifa diapazondan chiqib ketsa (o'chirishdan keyin) tuzatamiz.
  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(total / size) - 1);
    if (page > maxPage) setPage(maxPage);
  }, [total, size, page]);

  const pageItems = useMemo(
    () => filtered.slice(page * size, page * size + size),
    [filtered, page, size]
  );

  /* ── Stable callbacks ─────────────────────────────────── */
  const onSearchChange = useCallback((val) => { setSearch(val); setPage(0); }, []);
  const onPage = useCallback((p) => setPage(p), []);
  const onSize = useCallback((s) => { setSize(s); setPage(0); }, []);

  const openAdd = useCallback(() => { setEditData(null); setModalOpen(true); }, []);
  const handleEdit = useCallback((t) => { setEditData(t); setModalOpen(true); }, []);
  const handleDelete = useCallback((t) => setDeleteTarget(t), []);

  const closeModal = useCallback(() => { setModalOpen(false); setEditData(null); }, []);
  const closeDelete = useCallback(() => setDeleteTarget(null), []);
  const onRefresh = useCallback(() => refetch(), [refetch]);

  const handleSave = useCallback((form) => {
    if (editData?.id) {
      update.mutate({ id: editData.id, form }, {
        onSuccess: () => { setModalOpen(false); setEditData(null); },
      });
    } else {
      create.mutate(form, { onSuccess: () => setModalOpen(false) });
    }
  }, [editData, create, update]);

  const confirmDelete = useCallback((id) => {
    remove.mutate(id, { onSuccess: () => setDeleteTarget(null) });
  }, [remove]);

  const isSaving = create.isPending || update.isPending;
  const showPagination = !isLoading && !isError && total > 0;

  return (
    <div className="p-6 min-h-screen bg-slate-50 dark:bg-slate-950">
      <PhoneTypeToolbar
        onAdd={openAdd}
        onSearchChange={onSearchChange}
        onRefresh={onRefresh}
        isFetching={isFetching}
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <PhoneTypeTable
          types={pageItems}
          pageOffset={page * size}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
          searchActive={!!search}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        {showPagination && (
          <Pagination page={page} size={size} total={total} onPage={onPage} onSize={onSize} />
        )}
      </div>

      <PhoneTypeFormModal
        open={modalOpen}
        editData={editData}
        isSaving={isSaving}
        onClose={closeModal}
        onSave={handleSave}
      />
      <DeletePhoneTypeModal
        target={deleteTarget}
        isDeleting={remove.isPending}
        onClose={closeDelete}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
