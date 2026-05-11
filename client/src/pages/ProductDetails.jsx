import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getProductById } from '../api/productApi';
import { getProductReviews } from '../api/reviewApi';
import { formatPrice } from '../utils/format';

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [productRes, reviewsRes] = await Promise.all([
          getProductById(id),
          getProductReviews(id)
        ]);
        setProduct(productRes.data);
        setReviews(reviewsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (!product) return <p>Product not found.</p>;

  return (
    <>
      <img src={product.images[0]?.url} alt={product.name} style={{ width: '400px' }} />
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <p>{formatPrice(product.priceCents)}</p>
      <p>Stock: {product.stock}</p>
      <p>Rating: {product.averageRating} ({product.reviewCount} reviews)</p>
      <button>Add to Cart</button>

      <h2>Reviews</h2>
      {reviews.map(review => (
        <div key={review.id} style={{ borderBottom: '1px solid #ccc', margin: '1rem 0' }}>
          <p><strong>{review.user.name}</strong> - {review.rating}/5</p>
          <p>{review.comment}</p>
        </div>
      ))}
    </>
  );
}
