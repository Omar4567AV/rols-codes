import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft } from 'lucide-react';
import { getCategories, createCategory, updateCategory } from '@/api/index';
import { uploadCategoryImage, deleteImage } from '@/api/uploadApi';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { ImageUploader } from '@/components/ui/ImageUploader';
import type { UploadedFile } from '@/components/ui/ImageUploader';
import toast from 'react-hot-toast';
import styles from './AdminCategoryForm.module.css';

export const AdminCategoryForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState<UploadedFile[]>([]);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
    enabled: isEdit,
  });

  useEffect(() => {
    if (isEdit && categories) {
      const cat = categories.find((c) => c.id === id);
      if (cat) {
        setName(cat.name);
        setDescription(cat.description ?? '');
        setIsActive(cat.isActive);
        if (cat.imageUrl) {
          setImage([{ url: cat.imageUrl, publicId: cat.imagePublicId ?? '' }]);
        }
      }
    }
  }, [isEdit, categories, id]);

  const mutation = useMutation({
    mutationFn: (payload: { name: string; description?: string; imageUrl?: string; imagePublicId?: string; isActive: boolean }) =>
      isEdit ? updateCategory(id!, payload) : createCategory(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      toast.success(isEdit ? 'Category updated' : 'Category created');
      navigate('/admin');
    },
    onError: () => toast.error('Failed to save category'),
  });

  const handleUpload = async (files: File[]): Promise<UploadedFile[]> => {
    const result = await uploadCategoryImage(files[0]);
    return [result];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      name,
      description: description || undefined,
      imageUrl: image[0]?.url,
      imagePublicId: image[0]?.publicId || undefined,
      isActive,
    });
  };

  return (
    <main className={styles.main}>
      <div className={`${styles.page} container`}>
        <Link to="/admin" className={styles.back}>
          <ChevronLeft size={16} /> Back to Admin
        </Link>
        <h1 className={styles.title}>{isEdit ? 'Edit Category' : 'New Category'}</h1>

        <form onSubmit={handleSubmit} className={styles.layout}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Category Details</h3>
            <div className={styles.fields}>
              <Input
                label="Category Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="e.g. Outerwear"
              />
              <Textarea
                label="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description..."
              />
            </div>
          </div>

          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Category Image</h3>
            <ImageUploader
              multiple={false}
              maxFiles={1}
              value={image}
              onChange={setImage}
              onUpload={handleUpload}
              onDelete={deleteImage}
            />
          </div>

          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Visibility</h3>
            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <div>
                <strong>Active</strong>
                <p>Show this category in the store</p>
              </div>
            </label>
          </div>

          <div className={styles.actions}>
            <Button type="submit" size="lg" loading={mutation.isPending}>
              {isEdit ? 'Save Changes' : 'Create Category'}
            </Button>
            <Link to="/admin">
              <Button type="button" variant="ghost">Cancel</Button>
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
};
