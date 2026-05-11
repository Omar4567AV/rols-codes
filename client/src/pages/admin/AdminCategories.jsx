import { useState, useEffect } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../api/categoryApi';
import { uploadCategoryImage, deleteImage } from '../../api/uploadApi';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', description: '', imageUrl: '', imagePublicId: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const res = await getCategories();
    setCategories(res.data);
    setLoading(false);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    
    const res = await uploadCategoryImage(formData);
    setFormData(prev => ({ 
      ...prev, 
      imageUrl: res.data.url, 
      imagePublicId: res.data.publicId 
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isEditing) {
      await updateCategory(currentId, formData);
    } else {
      await createCategory(formData);
    }
    
    setFormData({ name: '', description: '', imageUrl: '', imagePublicId: '' });
    setIsEditing(false);
    loadData();
  };

  const handleDelete = async (id) => {
    if (confirm('Delete category?')) {
      await deleteCategory(id);
      loadData();
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Manage Categories</h1>
      <form onSubmit={handleSubmit}>
        <input placeholder="Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
        <input placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
        <input type="file" onChange={handleImageUpload} />
        <button type="submit">{isEditing ? 'Update' : 'Create'}</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map(c => (
            <tr key={c.id}>
              <td>{c.name}</td>
              <td>{c.description}</td>
              <td>
                <button onClick={() => { setIsEditing(true); setCurrentId(c.id); setFormData({name: c.name, description: c.description, imageUrl: c.imageUrl, imagePublicId: c.imagePublicId}); }}>Edit</button>
                <button onClick={() => handleDelete(c.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
