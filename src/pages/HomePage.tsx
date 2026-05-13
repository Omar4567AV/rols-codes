import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getProducts } from '@/api/productApi';
import { getCategories } from '@/api/index';
import { ProductCard } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/Button';
import styles from './HomePage.module.css';

export const HomePage: React.FC = () => {
  const { data: featuredData } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => getProducts({ featured: true, limit: 4 }),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  return (
    <main className={styles.main}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <p className={styles.heroEyebrow}>New Collection</p>
          <h1 className={styles.heroTitle}>
            Effortless<br />
            <em>Style</em>
          </h1>
          <p className={styles.heroSub}>
            Refined essentials for the modern wardrobe
          </p>
          <div className={styles.heroCtas}>
            <Link to="/shop">
              <Button size="lg">Shop Now</Button>
            </Link>
            <Link to="/shop?featured=true">
              <Button variant="secondary" size="lg">New In</Button>
            </Link>
          </div>
        </div>
        <div className={styles.heroImage}>
          <div className={styles.heroPlaceholder}>
            <span>ROLS</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <section className={`${styles.categories} container`}>
          <h2 className={styles.sectionTitle}>Shop by Category</h2>
          <div className={styles.categoryGrid}>
            {categories.slice(0, 3).map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className={styles.categoryCard}
              >
                <div className={styles.categoryImg}>
                  {cat.imageUrl ? (
                    <img src={cat.imageUrl} alt={cat.name} />
                  ) : (
                    <div className={styles.categoryPlaceholder} />
                  )}
                </div>
                <p className={styles.categoryName}>{cat.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className={`${styles.featured} container`}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Featured Pieces</h2>
          <Link to="/shop?featured=true" className={styles.seeAll}>
            View All →
          </Link>
        </div>
        <div className={styles.productGrid}>
          {featuredData?.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
          {!featuredData?.products.length &&
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={styles.skeletonCard}>
                <div className={styles.skeletonImg} />
                <div className={styles.skeletonText} />
                <div className={styles.skeletonTextSm} />
              </div>
            ))}
        </div>
      </section>

      {/* Banner */}
      <section className={styles.banner}>
        <div className={styles.bannerContent}>
          <p className={styles.bannerLabel}>Complimentary</p>
          <h2>Free Shipping on Orders Over $150</h2>
          <Link to="/shop"><Button variant="secondary" size="lg">Discover More</Button></Link>
        </div>
      </section>
    </main>
  );
};
