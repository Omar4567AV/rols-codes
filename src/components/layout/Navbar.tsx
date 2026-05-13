import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Search, Menu, X } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import styles from './Navbar.module.css';

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin, clearAuth, user } = useAuthStore();
  const { totalItems, openCart } = useCartStore();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    clearAuth();
    navigate('/');
  };

  const count = totalItems();

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
      <nav className={`${styles.nav} container`}>
        {/* Left */}
        <div className={styles.left}>
          <button
            className={styles.menuToggle}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <ul className={styles.links}>
            <li><NavLink to="/shop" className={({ isActive }) => isActive ? styles.active : ''}>Shop</NavLink></li>
            <li><NavLink to="/shop?featured=true" className={({ isActive }) => isActive ? styles.active : ''}>New In</NavLink></li>
            {isAdmin && (
              <li><NavLink to="/admin" className={({ isActive }) => isActive ? styles.active : ''}>Admin</NavLink></li>
            )}
          </ul>
        </div>

        {/* Brand */}
        <Link to="/" className={styles.brand}>ROLS</Link>

        {/* Right */}
        <div className={styles.right}>
          <button aria-label="Search" className={styles.iconBtn} onClick={() => navigate('/shop')}>
            <Search size={18} />
          </button>
          {isAuthenticated ? (
            <div className={styles.userMenu}>
              <button className={styles.iconBtn} aria-label="Account">
                <User size={18} />
              </button>
              <div className={styles.dropdown}>
                <span className={styles.dropdownName}>{user?.name}</span>
                <Link to="/orders">My Orders</Link>
                <button onClick={handleLogout}>Sign Out</button>
              </div>
            </div>
          ) : (
            <Link to="/login" className={styles.iconBtn} aria-label="Sign in">
              <User size={18} />
            </Link>
          )}
          <button className={styles.cartBtn} onClick={openCart} aria-label="Cart">
            <ShoppingBag size={18} />
            {count > 0 && <span className={styles.badge}>{count}</span>}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className={styles.mobileMenu}>
          <ul>
            <li><Link to="/shop" onClick={() => setMobileOpen(false)}>Shop</Link></li>
            <li><Link to="/shop?featured=true" onClick={() => setMobileOpen(false)}>New In</Link></li>
            {isAdmin && <li><Link to="/admin" onClick={() => setMobileOpen(false)}>Admin</Link></li>}
            {isAuthenticated ? (
              <>
                <li><Link to="/orders" onClick={() => setMobileOpen(false)}>My Orders</Link></li>
                <li><button onClick={() => { handleLogout(); setMobileOpen(false); }}>Sign Out</button></li>
              </>
            ) : (
              <li><Link to="/login" onClick={() => setMobileOpen(false)}>Sign In</Link></li>
            )}
          </ul>
        </div>
      )}
    </header>
  );
};
