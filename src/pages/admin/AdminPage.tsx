import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, Edit, Plus, Package, Tag, ShoppingCart, Users } from 'lucide-react';
import { getProducts } from '@/api/productApi';
import { getCategories, getAllOrders, updateOrderStatus } from '@/api/index';
import { formatPrice, formatDate, getOrderStatusColor } from '@/utils';
import { Button } from '@/components/ui/Button';
import type { OrderStatus } from '@/types';
import toast from 'react-hot-toast';
import styles from './AdminPage.module.css';

type AdminTab = 'products' | 'categories' | 'orders';

export const AdminPage: React.FC = () => {
  const [tab, setTab] = useState<AdminTab>('products');
  const qc = useQueryClient();

  const { data: productsData } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => getProducts({ limit: 50 }),
    enabled: tab === 'products',
  });
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
    enabled: tab === 'categories',
  });
  const { data: orders } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => getAllOrders(),
    enabled: tab === 'orders',
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      updateOrderStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Order status updated');
    },
  });

  const ORDER_STATUSES: OrderStatus[] = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  return (
    <main className={styles.main}>
      <div className={`${styles.page} container`}>
        <div className={styles.header}>
          <h1 className={styles.title}>Admin</h1>
          <p className={styles.subtitle}>Manage your store</p>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          {([
            ['products', 'Products', Package],
            ['categories', 'Categories', Tag],
            ['orders', 'Orders', ShoppingCart],
          ] as [AdminTab, string, React.ElementType][]).map(([id, label, Icon]) => (
            <button
              key={id}
              className={`${styles.tab} ${tab === id ? styles.activeTab : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {/* Products Tab */}
        {tab === 'products' && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>{productsData?.total ?? 0} Products</h2>
              <Link to="/admin/products/new">
                <Button size="sm"><Plus size={14} /> New Product</Button>
              </Link>
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {productsData?.products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className={styles.productCell}>
                        <div className={styles.productThumb}>
                          {p.images[0] ? (
                            <img src={p.images[0].url} alt={p.name} />
                          ) : <div className={styles.noThumb} />}
                        </div>
                        <span>{p.name}</span>
                      </div>
                    </td>
                    <td><span className={styles.pill}>{p.category?.name}</span></td>
                    <td>{formatPrice(p.priceCents, p.currency)}</td>
                    <td>
                      <span className={p.stock < 5 ? styles.lowStock : ''}>
                        {p.stock}
                      </span>
                    </td>
                    <td>
                      <span className={`${styles.dot} ${p.isActive ? styles.active : styles.inactive}`} />
                      {p.isActive ? 'Active' : 'Hidden'}
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <Link to={`/admin/products/${p.id}/edit`} className={styles.editBtn}>
                          <Edit size={14} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* Categories Tab */}
        {tab === 'categories' && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>{categories?.length ?? 0} Categories</h2>
              <Link to="/admin/categories/new">
                <Button size="sm"><Plus size={14} /> New Category</Button>
              </Link>
            </div>
            <div className={styles.categoryGrid}>
              {categories?.map((cat) => (
                <div key={cat.id} className={styles.catCard}>
                  <div className={styles.catImg}>
                    {cat.imageUrl ? <img src={cat.imageUrl} alt={cat.name} /> : <div className={styles.noCatImg} />}
                  </div>
                  <div className={styles.catInfo}>
                    <strong>{cat.name}</strong>
                    <span className={`${styles.dot} ${cat.isActive ? styles.active : styles.inactive}`} />
                  </div>
                  <Link to={`/admin/categories/${cat.id}/edit`} className={styles.editBtn}>
                    <Edit size={14} />
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Orders Tab */}
        {tab === 'orders' && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>{orders?.length ?? 0} Orders</h2>
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {orders?.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <Link to={`/orders/${order.id}`} className={styles.orderLink}>
                        #{order.id.slice(0, 8).toUpperCase()}
                      </Link>
                    </td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{order.items.length}</td>
                    <td>{formatPrice(order.totalCents)}</td>
                    <td>
                      <span style={{ color: getOrderStatusColor(order.status), fontSize: '12px', fontWeight: 500 }}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          updateStatus.mutate({ id: order.id, status: e.target.value as OrderStatus })
                        }
                        className={styles.statusSelect}
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </main>
  );
};
