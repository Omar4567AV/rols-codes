export const formatPrice = (priceCents: number, currency = 'USD'): string =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(priceCents / 100);

export const formatDate = (dateStr: string): string =>
  new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(dateStr));

export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const clsx = (...classes: (string | undefined | null | false)[]): string =>
  classes.filter(Boolean).join(' ');

export const getOrderStatusColor = (status: string): string => {
  const map: Record<string, string> = {
    PENDING: '#b8860b',
    PROCESSING: '#1a6eb5',
    SHIPPED: '#7b3fa0',
    DELIVERED: '#1a7a4a',
    CANCELLED: '#c0392b',
  };
  return map[status] ?? '#666';
};
