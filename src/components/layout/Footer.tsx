import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export const Footer: React.FC = () => (
  <footer className={styles.footer}>
    <div className={`${styles.inner} container`}>
      <div className={styles.brand}>
        <Link to="/" className={styles.logo}>ROLS</Link>
        <p>Effortless style for the modern wardrobe.</p>
      </div>
      <div className={styles.links}>
        <div>
          <h4>Shop</h4>
          <ul>
            <li><Link to="/shop">All Products</Link></li>
            <li><Link to="/shop?featured=true">New In</Link></li>
          </ul>
        </div>
        <div>
          <h4>Account</h4>
          <ul>
            <li><Link to="/login">Sign In</Link></li>
            <li><Link to="/orders">My Orders</Link></li>
          </ul>
        </div>
      </div>
    </div>
    <div className={`${styles.bottom} container`}>
      <p>© {new Date().getFullYear()} ROLS. All rights reserved.</p>
    </div>
  </footer>
);
