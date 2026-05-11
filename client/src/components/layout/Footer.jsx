import { Link } from 'react-router-dom';
import './Footer.scss';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-brand">
            <h2>ROLS CODES</h2>
            <p>Providing the finest collection of luxury electronics and high-performance coding accessories.</p>
          </div>

          <div className="footer-links">
            <div>
              <h4>Shop</h4>
              <ul>
                <li><Link to="/shop">All Products</Link></li>
                <li><Link to="/shop?featured=true">Featured</Link></li>
              </ul>
            </div>
            <div>
              <h4>Account</h4>
              <ul>
                <li><Link to="/account">My Profile</Link></li>
                <li><Link to="/register">Create Account</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} ROLS CODES. Designed for Excellence.</p>
        </div>
      </div>
    </footer>
  );
}
