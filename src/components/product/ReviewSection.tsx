import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Star, Trash2 } from 'lucide-react';
import { getProductReviews, createReview, deleteReview } from '@/api/reviewApi';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { formatDate } from '@/utils';
import toast from 'react-hot-toast';
import styles from './ReviewSection.module.css';

interface ReviewSectionProps {
  productId: string;
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({ productId }) => {
  const { isAuthenticated, user } = useAuthStore();
  const qc = useQueryClient();

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['reviews', productId],
    queryFn: () => getProductReviews(productId),
  });

  const addMutation = useMutation({
    mutationFn: () => createReview(productId, { rating, comment: comment.trim() || undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews', productId] });
      toast.success('Review submitted');
      setRating(0);
      setComment('');
      setFormOpen(false);
    },
    onError: () => toast.error('Failed to submit review. You may have already reviewed this product.'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteReview(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews', productId] });
      toast.success('Review deleted');
    },
  });

  const avgRating = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  const hasReviewed = reviews.some((r) => r.userId === user?.id);

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2>
          Reviews
          {reviews.length > 0 && (
            <span className={styles.count}> ({reviews.length})</span>
          )}
        </h2>
        {reviews.length > 0 && (
          <div className={styles.avgRating}>
            <Stars value={avgRating} />
            <span>{avgRating.toFixed(1)}</span>
          </div>
        )}
        {isAuthenticated && !hasReviewed && !formOpen && (
          <Button variant="secondary" size="sm" onClick={() => setFormOpen(true)}>
            Write a Review
          </Button>
        )}
      </div>

      {/* Add review form */}
      {formOpen && (
        <form
          className={styles.form}
          onSubmit={(e) => { e.preventDefault(); addMutation.mutate(); }}
        >
          <div className={styles.ratingPicker}>
            <p className={styles.ratingLabel}>Your Rating *</p>
            <div className={styles.stars}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onMouseEnter={() => setHoverRating(n)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(n)}
                  aria-label={`Rate ${n} stars`}
                >
                  <Star
                    size={24}
                    fill={(hoverRating || rating) >= n ? 'currentColor' : 'none'}
                    className={(hoverRating || rating) >= n ? styles.starOn : styles.starOff}
                  />
                </button>
              ))}
            </div>
          </div>
          <Textarea
            label="Comment (optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your thoughts about this product..."
            rows={3}
          />
          <div className={styles.formActions}>
            <Button
              type="submit"
              size="sm"
              loading={addMutation.isPending}
              disabled={rating === 0}
            >
              Submit Review
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => { setFormOpen(false); setRating(0); setComment(''); }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* Reviews list */}
      {isLoading ? (
        <p className={styles.empty}>Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className={styles.empty}>
          No reviews yet.{' '}
          {isAuthenticated
            ? !formOpen && <button className={styles.writeLink} onClick={() => setFormOpen(true)}>Be the first to write one.</button>
            : 'Sign in to leave a review.'}
        </p>
      ) : (
        <ul className={styles.list}>
          {reviews.map((review) => (
            <li key={review.id} className={styles.reviewCard}>
              <div className={styles.reviewTop}>
                <Stars value={review.rating} size={14} />
                <div className={styles.reviewMeta}>
                  <strong>{review.user?.name ?? 'Customer'}</strong>
                  <time>{formatDate(review.createdAt)}</time>
                </div>
                {(user?.id === review.userId || user?.role === 'ADMIN') && (
                  <button
                    className={styles.deleteBtn}
                    onClick={() => deleteMutation.mutate(review.id)}
                    aria-label="Delete review"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
              {review.comment && (
                <p className={styles.comment}>{review.comment}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

// ─── Stars helper ─────────────────────────────────────────────────────────────
const Stars: React.FC<{ value: number; size?: number }> = ({ value, size = 16 }) => (
  <div style={{ display: 'flex', gap: 2 }}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star
        key={n}
        size={size}
        fill={n <= Math.round(value) ? 'currentColor' : 'none'}
        style={{ color: n <= Math.round(value) ? '#8b5e3c' : '#d0ccc4' }}
      />
    ))}
  </div>
);
