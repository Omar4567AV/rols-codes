import { Link } from 'react-router-dom';
import { formatPrice } from '../../utils/format';

export default function ProductCard({ product }) {
  return (
    <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
      <img src={product.images[0]?.url} alt={product.name} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
      <h3>{product.name}</h3>
      <p>{formatPrice(product.priceCents)}</p>
      <Link to={`/products/${product.id}`}>View Details</Link>
    </div>
  );
}
