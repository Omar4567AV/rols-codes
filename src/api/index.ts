import api from './axios';
import type { Category, Order, CreateOrderPayload, Review, OrderStatus } from '@/types';

// ─── Category ────────────────────────────────────────────────────────────────

export const getCategories = async (): Promise<Category[]> => {
  const { data } = await api.get<Category[]>('/categories');
  return data;
};

export const createCategory = async (payload: FormData | Partial<Category>): Promise<Category> => {
  const { data } = await api.post<Category>('/categories', payload);
  return data;
};

export const updateCategory = async (id: string, payload: FormData | Partial<Category>): Promise<Category> => {
  const { data } = await api.put<Category>(`/categories/${id}`, payload);
  return data;
};

export const deleteCategory = async (id: string): Promise<void> => {
  await api.delete(`/categories/${id}`);
};

// ─── Order ───────────────────────────────────────────────────────────────────

export const createOrder = async (payload: CreateOrderPayload): Promise<Order> => {
  const { data } = await api.post<Order>('/orders', payload);
  return data;
};

export const getMyOrders = async (): Promise<Order[]> => {
  const { data } = await api.get<Order[]>('/orders/my-orders');
  return data;
};

export const getAllOrders = async (params?: { page?: number; status?: OrderStatus }): Promise<Order[]> => {
  const { data } = await api.get<Order[]>('/orders', { params });
  return data;
};

export const getOrderById = async (id: string): Promise<Order> => {
  const { data } = await api.get<Order>(`/orders/${id}`);
  return data;
};

export const updateOrderStatus = async (id: string, status: OrderStatus): Promise<Order> => {
  const { data } = await api.put<Order>(`/orders/${id}/status`, { status });
  return data;
};

// ─── Review ──────────────────────────────────────────────────────────────────

export const getProductReviews = async (productId: string): Promise<Review[]> => {
  const { data } = await api.get<Review[]>(`/reviews/product/${productId}`);
  return data;
};

export const createReview = async (payload: {
  productId: string;
  rating: number;
  comment?: string;
}): Promise<Review> => {
  const { data } = await api.post<Review>('/reviews', payload);
  return data;
};

export const deleteReview = async (id: string): Promise<void> => {
  await api.delete(`/reviews/${id}`);
};
