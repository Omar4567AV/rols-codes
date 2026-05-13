import api from './axios';
import type { Product, ProductsResponse, ProductFilters } from '@/types';

export const getProducts = async (params: ProductFilters = {}): Promise<ProductsResponse> => {
  const { data } = await api.get<ProductsResponse>('/products', { params });
  return data;
};

export const getProductById = async (id: string): Promise<Product> => {
  const { data } = await api.get<Product>(`/products/${id}`);
  return data;
};

export const getProductBySlug = async (slug: string): Promise<Product> => {
  const { data } = await api.get<Product>(`/products/slug/${slug}`);
  return data;
};

export const createProduct = async (productData: FormData | Partial<Product>): Promise<Product> => {
  const { data } = await api.post<Product>('/products', productData);
  return data;
};

export const updateProduct = async (id: string, productData: FormData | Partial<Product>): Promise<Product> => {
  const { data } = await api.put<Product>(`/products/${id}`, productData);
  return data;
};

export const deleteProduct = async (id: string): Promise<void> => {
  await api.delete(`/products/${id}`);
};
