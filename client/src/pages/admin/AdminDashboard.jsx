import { useState, useEffect } from 'react';
import { 
  getAdminStats, 
  getRecentOrders, 
  getLowStockProducts, 
  getTopProducts, 
  getMonthlySales 
} from '../../api/adminApi';
import { formatPrice } from '../../utils/format';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [statsRes, ordersRes, lowStockRes, topProductsRes] = await Promise.all([
          getAdminStats(),
          getRecentOrders(),
          getLowStockProducts(),
          getTopProducts()
        ]);
        setStats(statsRes.data);
        setRecentOrders(ordersRes.data);
        setLowStock(lowStockRes.data);
        setTopProducts(topProductsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div>
      <h1>Admin Dashboard</h1>
      
      {stats && (
        <section>
          <h2>Summary</h2>
          <div>Total Revenue: {formatPrice(stats.totalRevenueCents)}</div>
          <div>Total Orders: {stats.orders.TOTAL}</div>
          <div>Total Products: {stats.totalProducts}</div>
          <div>Total Users: {stats.totalUsers}</div>
        </section>
      )}

      <section>
        <h2>Recent Orders</h2>
        <ul>
          {recentOrders.map(order => (
            <li key={order.id}>{order.user.name} - {formatPrice(order.totalCents)} ({order.status})</li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Low Stock</h2>
        <ul>
          {lowStock.map(p => (
            <li key={p.id}>{p.name} (Stock: {p.stock})</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
