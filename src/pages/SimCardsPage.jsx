import { useCallback, useMemo, useState } from 'react';
import {
  SimCardToolbar,
  SimCardTable,
  Pagination,
  SimCardFormModal,
  DeleteSimCardModal,
  SimCardDetailsModal,
  useSimCards,
  useSimCardMutations,
  useDownloadFile,
  DEFAULT_PAGE_SIZE,
  DEFAULT_SORT,
} from '../features/sim-cards';
import { useOperators } from '../features/mobile-operators/hooks';
import { useTypes } from '../features/phone-number-types/hooks';

const EMPTY = [];

/**
 * Xodim SIM kartalari — CRUD sahifasi (server-side pagination + filtr + search).
 *
 * Orkestrator: holatni va child komponentlar o'rtasidagi simlarni boshqaradi.
 * UI bo'laklari `features/sim-cards` ichida memo qilingan. Operator/Tur ro'yxatlari
 * mavjud `mobile-operators` va `phone-number-types` hooklaridan qayta ishlatiladi
 * (react-query keshlangan — ortiqcha so'rov yo'q).
 */
export default function SimCardsPage() {
  const [search, setSearch] = useState('');
  const [operatorId, setOperatorId] = useState('');
  const [typeId, setTypeId] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(DEFAULT_PAGE_SIZE);

  const [modalOpen, setModalOpen] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [detailsTarget, setDetailsTarget] = useState(null);

  // Filtr dropdownlari uchun (keshlangan).
  const { data: operators = EMPTY } = useOperators();
  const { data: types = EMPTY } = useTypes();

  const params = useMemo(
    () => ({
      search: search || undefined,
      operatorId: operatorId || undefined,
      typeId: typeId || undefined,
      page,
      size,
      sortBy: DEFAULT_SORT.sortBy,
      sortDirection: DEFAULT_SORT.sortDirection,
    }),
    [search, operatorId, typeId, page, size]
  );

  const { data, isLoading, isError, isFetching, refetch } = useSimCards(params);
  const result = data?.data ?? {};
  const cards = result.content ?? EMPTY;
  const totalItems = result.totalItems ?? 0;
  const totalPages = result.totalPages ?? 1;
  const totalFee = result.totalSubscriptionFee ?? 0;

  const { create, update, remove } = useSimCardMutations();
  const { mutate: downloadMutate, isPending: isDownloading, variables: dlVars } = useDownloadFile();
  const downloadingId = isDownloading ? dlVars?.id : null;

  /* ── Stable callbacks (jadvalga uzatiladi) ────────────── */
  const onSearchChange = useCallback((val) => { setSearch(val); setPage(0); }, []);
  const onOperatorChange = useCallback((val) => { setOperatorId(val); setPage(0); }, []);
  const onTypeChange = useCallback((val) => { setTypeId(val); setPage(0); }, []);
  const onPage = useCallback((p) => setPage(p), []);
  const onSize = useCallback((s) => { setSize(s); setPage(0); }, []);

  const openAdd = useCallback(() => { setEditData(null); setModalOpen(true); }, []);
  const handleView = useCallback((sc) => setDetailsTarget(sc), []);
  const handleEdit = useCallback((sc) => { setEditData(sc); setModalOpen(true); }, []);
  const handleDelete = useCallback((sc) => setDeleteTarget(sc), []);
  const handleDownload = useCallback((sc) => downloadMutate({ id: sc.id, fileName: sc.fileName }), [downloadMutate]);

  const closeModal = useCallback(() => { setModalOpen(false); setEditData(null); }, []);
  const closeDetails = useCallback(() => setDetailsTarget(null), []);
  const closeDelete = useCallback(() => setDeleteTarget(null), []);
  const onRefresh = useCallback(() => refetch(), [refetch]);

  const handleSave = useCallback(({ form, file }) => {
    if (editData?.id) {
      update.mutate({ id: editData.id, form, file }, {
        onSuccess: () => { setModalOpen(false); setEditData(null); },
      });
    } else {
      create.mutate({ form, file }, { onSuccess: () => setModalOpen(false) });
    }
  }, [editData, create, update]);

  const confirmDelete = useCallback((id) => {
    remove.mutate(id, { onSuccess: () => setDeleteTarget(null) });
  }, [remove]);

  const isSaving = create.isPending || update.isPending;
  const showPagination = !isLoading && !isError && totalItems > 0;
  const filterActive = !!(search || operatorId || typeId);

  return (
    <div className="p-6 min-h-screen bg-slate-50 dark:bg-slate-950">
      <SimCardToolbar
        operators={operators}
        types={types}
        operatorId={operatorId}
        typeId={typeId}
        totalFee={totalFee}
        isFetching={isFetching}
        onAdd={openAdd}
        onRefresh={onRefresh}
        onSearchChange={onSearchChange}
        onOperatorChange={onOperatorChange}
        onTypeChange={onTypeChange}
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <SimCardTable
          cards={cards}
          pageOffset={page * size}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
          filterActive={filterActive}
          downloadingId={downloadingId}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onDownload={handleDownload}
        />

        {showPagination && (
          <Pagination
            page={page}
            size={size}
            totalItems={totalItems}
            totalPages={totalPages}
            onPage={onPage}
            onSize={onSize}
          />
        )}
      </div>

      <SimCardFormModal
        open={modalOpen}
        editData={editData}
        isSaving={isSaving}
        operators={operators}
        types={types}
        onClose={closeModal}
        onSave={handleSave}
      />
      <DeleteSimCardModal
        target={deleteTarget}
        isDeleting={remove.isPending}
        onClose={closeDelete}
        onConfirm={confirmDelete}
      />
      <SimCardDetailsModal target={detailsTarget} onClose={closeDetails} />
    </div>
  );
}
