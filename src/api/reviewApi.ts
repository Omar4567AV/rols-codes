import api from './axios';
import type { Review } from '@/types';

export const getProductReviews = async (productId: string): Promise<Review[]> => {
  const { data } = await api.get<Review[]>(`/reviews/product/${productId}`);
  return data;
};

export const createReview = async (
  productId: string,
  payload: { rating: number; comment?: string }
): Promise<Review> => {
  const { data } = await api.post<Review>(`/reviews/product/${productId}`, payload);
  return data;
};

export const deleteReview = async (id: string): Promise<void> => {
  await api.delete(`/reviews/${id}`);
};
