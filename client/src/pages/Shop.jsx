import { useState, useEffect } from 'react';
import { getProducts } from '../api/productApi';
import { getCategories } from '../api/categoryApi';
import ProductGrid from '../components/products/ProductGrid';

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    sort: 'createdAt:desc',
    page: 1,
    limit: 12,
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          getProducts(filters),
          getCategories()
        ]);
        setProducts(productsRes.data);
        setCategories(categoriesRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [filters]);

  return (
    <>
      <h1>Shop</h1>
      <input
        type="text"
        placeholder="Search..."
        value={filters.search}
        onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
      />
      <select onChange={(e) => setFilters(f => ({ ...f, category: e.target.value }))}>
        <option value="">All Categories</option>
        {categories.map(cat => <option key={cat.id} value={cat.slug}>{cat.name}</option>)}
      </select>

      {loading ? <p>Loading...</p> : <ProductGrid products={products} />}
    </>
  );
}
