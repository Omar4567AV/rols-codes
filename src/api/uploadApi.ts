import api from './axios';

export interface UploadedImage {
  url: string;
  publicId: string;
}

export const uploadProductImages = async (files: File[]): Promise<UploadedImage[]> => {
  const formData = new FormData();
  files.forEach((file) => formData.append('images', file));
  const { data } = await api.post<{ status: string; data: UploadedImage[] }>(
    '/uploads/product',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return data.data;
};

export const uploadCategoryImage = async (file: File): Promise<UploadedImage> => {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await api.post<{ status: string; data: UploadedImage }>(
    '/uploads/category',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return data.data;
};

export const deleteImage = async (publicId: string): Promise<void> => {
  await api.delete('/uploads', { data: { publicId } });
};
