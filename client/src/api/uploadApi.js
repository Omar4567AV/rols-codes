import api from './axios';

export const uploadProductImage = async (formData) => {
  const { data } = await api.post('/uploads/product', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data;
};

export const uploadCategoryImage = async (formData) => {
  const { data } = await api.post('/uploads/category', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data;
};

export const deleteImage = async (publicId) => {
  const { data } = await api.delete('/uploads', { data: { publicId } });
  return data;
};
