import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, Plus, X } from 'lucide-react';
import { getProductById, createProduct, updateProduct } from '@/api/productApi';
import { getCategories } from '@/api/index';
import { uploadProductImages, deleteImage } from '@/api/uploadApi';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { ImageUploader } from '@/components/ui/ImageUploader';
import type { UploadedFile } from '@/components/ui/ImageUploader';
import toast from 'react-hot-toast';
import styles from './AdminProductForm.module.css';

export const AdminProductForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const qc = useQueryClient();

  // Form state
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [priceCents, setPriceCents] = useState('');
  const [stock, setStock] = useState('');
  const [sku, setSku] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [images, setImages] = useState<UploadedFile[]>([]);

  const { data: product } = useQuery({
    queryKey: ['product-admin', id],
    queryFn: () => getProductById(id!),
    enabled: isEdit,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  // Populate form in edit mode
  useEffect(() => {
    if (product) {
      setName(product.name);
      setCategoryId(product.categoryId);
      setDescription(product.description);
      setPriceCents(String(product.priceCents));
      setStock(String(product.stock));
      setSku(product.sku ?? '');
      setCurrency(product.currency);
      setIsActive(product.isActive);
      setIsFeatured(product.isFeatured);
      setTags(product.tags?.map((t) => t.tag) ?? []);
      setImages(
        product.images?.map((img) => ({
          url: img.url,
          publicId: img.publicId ?? '',
        })) ?? []
      );
    }
  }, [product]);

  const mutation = useMutation({
    mutationFn: (payload: Parameters<typeof createProduct>[0]) =>
      isEdit ? updateProduct(id!, payload) : createProduct(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      toast.success(isEdit ? 'Product updated' : 'Product created');
      navigate('/admin');
    },
    onError: () => toast.error('Failed to save product'),
  });

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
    }
    setTagInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) { toast.error('Please select a category'); return; }

    mutation.mutate({
      name,
      categoryId,
      description,
      priceCents: parseInt(priceCents, 10),
      stock: parseInt(stock, 10),
      sku: sku || undefined,
      currency,
      isActive,
      isFeatured,
      tags: tags.map((tag) => ({ tag })) as never,
      images: images.map((img, i) => ({
        url: img.url,
        publicId: img.publicId || undefined,
        sortOrder: i,
      })) as never,
    } as never);
  };

  const categoryOptions = [
    { value: '', label: '— Select a category —' },
    ...(categories?.map((c) => ({ value: c.id, label: c.name })) ?? []),
  ];

  return (
    <main className={styles.main}>
      <div className={`${styles.page} container`}>
        <Link to="/admin" className={styles.back}>
          <ChevronLeft size={16} /> Back to Admin
        </Link>
        <h1 className={styles.title}>{isEdit ? 'Edit Product' : 'New Product'}</h1>

        <form onSubmit={handleSubmit} className={styles.layout}>
          {/* Left column */}
          <div className={styles.left}>
            <section className={styles.card}>
              <h3 className={styles.cardTitle}>Details</h3>
              <div className={styles.fields}>
                <Input
                  label="Product Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="e.g. Linen Blazer"
                />
                <Select
                  label="Category *"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  options={categoryOptions}
                />
                <Textarea
                  label="Description *"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  placeholder="Describe this product..."
                />
              </div>
            </section>

            <section className={styles.card}>
              <h3 className={styles.cardTitle}>Pricing & Inventory</h3>
              <div className={styles.grid2}>
                <Input
                  label="Price (in cents) *"
                  type="number"
                  min="0"
                  value={priceCents}
                  onChange={(e) => setPriceCents(e.target.value)}
                  required
                  hint="e.g. 9900 = $99.00"
                />
                <Select
                  label="Currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  options={[
                    { value: 'USD', label: 'USD' },
                    { value: 'EUR', label: 'EUR' },
                    { value: 'GBP', label: 'GBP' },
                    { value: 'LBP', label: 'LBP' },
                  ]}
                />
                <Input
                  label="Stock *"
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  required
                />
                <Input
                  label="SKU (optional)"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="e.g. BLZ-LIN-001"
                />
              </div>
            </section>

            <section className={styles.card}>
              <h3 className={styles.cardTitle}>Tags</h3>
              <div className={styles.tagRow}>
                <Input
                  label=""
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                  placeholder="Type a tag and press Enter"
                />
                <Button type="button" variant="secondary" size="sm" onClick={addTag}>
                  <Plus size={14} /> Add
                </Button>
              </div>
              {tags.length > 0 && (
                <div className={styles.tags}>
                  {tags.map((tag) => (
                    <span key={tag} className={styles.tag}>
                      {tag}
                      <button type="button" onClick={() => setTags(tags.filter((t) => t !== tag))}>
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right column */}
          <div className={styles.right}>
            <section className={styles.card}>
              <h3 className={styles.cardTitle}>Images</h3>
              <ImageUploader
                multiple
                maxFiles={5}
                value={images}
                onChange={setImages}
                onUpload={uploadProductImages}
                onDelete={deleteImage}
              />
              <p className={styles.hint}>Upload up to 5 images. First image is the cover.</p>
            </section>

            <section className={styles.card}>
              <h3 className={styles.cardTitle}>Visibility</h3>
              <div className={styles.toggles}>
                <label className={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                  />
                  <div className={styles.toggleInfo}>
                    <strong>Active</strong>
                    <span>Visible in the store</span>
                  </div>
                </label>
                <label className={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                  />
                  <div className={styles.toggleInfo}>
                    <strong>Featured</strong>
                    <span>Show in "New In" section</span>
                  </div>
                </label>
              </div>
            </section>

            <div className={styles.actions}>
              <Button type="submit" fullWidth size="lg" loading={mutation.isPending}>
                {isEdit ? 'Save Changes' : 'Create Product'}
              </Button>
              <Link to="/admin">
                <Button type="button" variant="ghost" fullWidth>Cancel</Button>
              </Link>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
};
