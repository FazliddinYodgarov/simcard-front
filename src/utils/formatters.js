export const formatNumber = (val) =>
  val != null ? new Intl.NumberFormat('ru-RU').format(Math.round(val)) : '—';

export const formatMoney = (val) =>
  val != null
    ? new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val)
    : '—';

// Pul summasi + "so'm" qo'shimchasi (abonent to'lovlari uchun)
export const formatSom = (val) =>
  val != null ? `${formatMoney(val)} so'm` : '—';

export const formatDate = (dateStr) => {
  if (!dateStr) return '---';
  const d = new Date(dateStr);
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

// "+998901234567" -> "+998 90 123 45 67"  (UZ format: +998 XX XXX XX XX)
export const formatPhone = (raw) => {
  if (!raw) return raw || '';
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('998')) {
    const d = digits;
    return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10, 12)}`;
  }
  return raw; // boshqa formatlarni o'zgartirmaymiz
};

export const formatCompact = (num) => {
  if (!num && num !== 0) return '0';
  if (Math.abs(num) >= 1_000_000_000) return `$${(num / 1_000_000_000).toFixed(1)}B`;
  if (Math.abs(num) >= 1_000_000) return `$${(num / 1_000_000).toFixed(1)}M`;
  if (Math.abs(num) >= 1_000) return `$${(num / 1_000).toFixed(1)}K`;
  return `$${Math.round(num)}`;
};
