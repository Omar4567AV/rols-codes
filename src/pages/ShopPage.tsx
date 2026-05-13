import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SlidersHorizontal, X } from 'lucide-react';
import { getProducts } from '@/api/productApi';
import { getCategories } from '@/api/index';
import { ProductCard } from '@/components/product/ProductCard';
import { Button } from '@/components/ui/Button';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';
import type { ProductFilters } from '@/types';
import styles from './ShopPage.module.css';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
] as const;

export const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState<ProductFilters>({
    page: 1,
    limit: 12,
    category: searchParams.get('category') ?? undefined,
    search: searchParams.get('search') ?? undefined,
    featured: searchParams.get('featured') === 'true' ? true : undefined,
    sortBy: (searchParams.get('sortBy') as ProductFilters['sortBy']) ?? 'newest',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => getProducts(filters),
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const updateFilter = (key: keyof ProductFilters, value: unknown) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({ page: 1, limit: 12, sortBy: 'newest' });
    setSearchParams({});
  };

  const hasFilters = !!(filters.category || filters.search || filters.featured);

  return (
    <main className={styles.main}>
      <div className={`${styles.page} container`}>
        {/* Page Header */}
        <div className={styles.header}>
          <h1 className={styles.title}>
            {filters.featured ? 'New In' : filters.category
              ? categories?.find((c) => c.slug === filters.category)?.name ?? 'Shop'
              : 'All Products'}
          </h1>
          {data && (
            <p className={styles.count}>{data.total} pieces</p>
          )}
        </div>

        <div className={styles.layout}>
          {/* Sidebar Filters */}
          <aside className={`${styles.sidebar} ${filtersOpen ? styles.open : ''}`}>
            <div className={styles.sidebarHeader}>
              <h4>Filters</h4>
              <button onClick={() => setFiltersOpen(false)} className={styles.closeFilters}>
                <X size={16} />
              </button>
            </div>

            <div className={styles.filterGroup}>
              <h5>Category</h5>
              <ul>
                <li>
                  <button
                    className={!filters.category ? styles.activeFilter : ''}
                    onClick={() => updateFilter('category', undefined)}
                  >
                    All
                  </button>
                </li>
                {categories?.map((cat) => (
                  <li key={cat.id}>
                    <button
                      className={filters.category === cat.slug ? styles.activeFilter : ''}
                      onClick={() => updateFilter('category', cat.slug)}
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.filterGroup}>
              <h5>Featured</h5>
              <label className={styles.toggle}>
                <input
                  type="checkbox"
                  checked={!!filters.featured}
                  onChange={(e) => updateFilter('featured', e.target.checked ? true : undefined)}
                />
                New Arrivals Only
              </label>
            </div>

            {hasFilters && (
              <button className={styles.clearBtn} onClick={clearFilters}>
                Clear All Filters
              </button>
            )}
          </aside>

          {/* Products */}
          <div className={styles.content}>
            {/* Toolbar */}
            <div className={styles.toolbar}>
              <button
                className={styles.filterToggle}
                onClick={() => setFiltersOpen(!filtersOpen)}
              >
                <SlidersHorizontal size={16} />
                Filters {hasFilters && <span className={styles.filterDot} />}
              </button>
              <div className={styles.sortWrap}>
                <label htmlFor="sort" className={styles.sortLabel}>Sort:</label>
                <select
                  id="sort"
                  value={filters.sortBy}
                  onChange={(e) => updateFilter('sortBy', e.target.value)}
                  className={styles.sortSelect}
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search */}
            <div className={styles.searchBar}>
              <input
                type="search"
                placeholder="Search products..."
                value={filters.search ?? ''}
                onChange={(e) => updateFilter('search', e.target.value || undefined)}
                className={styles.searchInput}
              />
            </div>

            {/* Grid */}
            {isLoading ? (
              <ProductGridSkeleton count={8} />
            ) : data?.products.length === 0 ? (
              <div className={styles.empty}>
                <p>No products found</p>
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className={styles.grid}>
                {data?.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className={styles.pagination}>
                {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`${styles.pageBtn} ${filters.page === page ? styles.activePage : ''}`}
                    onClick={() => setFilters((p) => ({ ...p, page }))}
                  >
                    {page}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
