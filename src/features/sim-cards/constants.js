// Shared constants for the SIM Cards (Xodim SIM kartalari) feature.

export const PAGE_SIZES = [10, 20, 50, 100];

export const DEFAULT_PAGE_SIZE = 10;

export const DEFAULT_SORT = { sortBy: 'id', sortDirection: 'desc' };

// Ruxsat etilgan file turlari (Swagger: PDF, DOC, JPG, PNG).
export const FILE_ACCEPT = '.pdf,.doc,.docx,.jpg,.jpeg,.png';

// Empty form shape — create/edit modal uchun yagona manba.
export const EMPTY_FORM = {
  employeeId: '',
  employeeName: '',
  employeePhoto: null,
  operatorId: '',
  typeId: '',
  phoneNumber: '',
  tariff: '',
  roamingInternet: '',
  subscriptionFee: '',
  isActive: true,
  startDate: '',
  expirationDate: '',
  description: '',
};
