import { useState, useEffect } from 'react';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../../api/productApi';
import { uploadProductImage, deleteImage } from '../../api/uploadApi';
import { getCategories } from '../../api/categoryApi';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', description: '', price: '', stock: '', categoryId: '', images: [] });
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [pRes, cRes] = await Promise.all([getProducts(), getCategories()]);
    setProducts(pRes.data);
    setCategories(cRes.data);
    setLoading(false);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    
    const res = await uploadProductImage(formData);
    setFormData(prev => ({ ...prev, images: [...prev.images, ...res.data] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      priceCents: Math.round(Number(formData.price) * 100),
      stock: Number(formData.stock)
    };
    
    if (isEditing) {
      await updateProduct(currentId, payload);
    } else {
      await createProduct(payload);
    }
    
    setFormData({ name: '', description: '', price: '', stock: '', categoryId: '', images: [] });
    setIsEditing(false);
    loadData();
  };

  const handleDelete = async (id) => {
    if (confirm('Delete product?')) {
      await deleteProduct(id);
      loadData();
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Manage Products</h1>
      <form onSubmit={handleSubmit}>
        <input placeholder="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
        <input placeholder="Price" type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} required />
        <input placeholder="Stock" type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} required />
        <select value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})} required>
          <option value="">Select Category</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input type="file" multiple onChange={handleImageUpload} />
        <button type="submit">{isEditing ? 'Update' : 'Create'}</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.priceCents / 100}</td>
              <td>{p.stock}</td>
              <td>
                <button onClick={() => { setIsEditing(true); setCurrentId(p.id); setFormData({name: p.name, description: p.description, price: p.priceCents/100, stock: p.stock, categoryId: p.categoryId, images: p.images}); }}>Edit</button>
                <button onClick={() => handleDelete(p.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
