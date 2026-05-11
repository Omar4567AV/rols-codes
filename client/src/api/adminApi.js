import api from './axios';

export const getAdminStats = async () => {
  const { data } = await api.get('/admin/stats');
  return data;
};

export const getRecentOrders = async () => {
  const { data } = await api.get('/admin/recent-orders');
  return data;
};

export const getLowStockProducts = async () => {
  const { data } = await api.get('/admin/low-stock-products');
  return data;
};

export const getTopProducts = async () => {
  const { data } = await api.get('/admin/top-products');
  return data;
};

export const getMonthlySales = async () => {
  const { data } = await api.get('/admin/sales/monthly');
  return data;
};
