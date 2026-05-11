import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../api/productApi';
import { getCategories } from '../api/categoryApi';
import ProductGrid from '../components/products/ProductGrid';
import './Home.scss';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          getProducts({ featured: 'true', limit: 4 }),
          getCategories()
        ]);
        setFeaturedProducts(productsRes.data);
        setCategories(categoriesRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="page-enter">
      <section className="hero">
        <h1>ROLS CODES</h1>
        <p>Curated Luxury Electronics & Accessories</p>
        <Link to="/shop" className="cta-button">Explore Shop</Link>
      </section>

      <div className="container">
        <h2 className="section-title">Featured Products</h2>
        {loading ? (
          <p style={{ textAlign: 'center' }}>Loading featured collections...</p>
        ) : (
          <ProductGrid products={featuredProducts} />
        )}

        <h2 className="section-title" style={{ marginTop: '5rem' }}>Shop by Category</h2>
        <div className="category-list">
          {categories.map(cat => (
            <Link to={`/shop?category=${cat.slug}`} key={cat.id} className="category-item">
              <h3>{cat.name}</h3>
              {cat.description && <p className="tagline">{cat.description}</p>}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
