import React from 'react';
import styles from './Skeleton.module.css';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  aspectRatio?: string;
  rounded?: boolean;
  className?: string;
  count?: number;
  gap?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  aspectRatio,
  rounded = false,
  className = '',
  count = 1,
  gap = 8,
}) => {
  const style: React.CSSProperties = {
    width,
    height: aspectRatio ? undefined : height,
    aspectRatio,
    borderRadius: rounded ? '50%' : 0,
  };

  if (count === 1) {
    return <div className={`${styles.skeleton} ${className}`} style={style} />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`${styles.skeleton} ${className}`} style={style} />
      ))}
    </div>
  );
};

// Preset compound skeletons
export const ProductCardSkeleton: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <Skeleton aspectRatio="3/4" />
    <Skeleton height={12} width="50%" />
    <Skeleton height={16} width="80%" />
    <Skeleton height={12} width="35%" />
  </div>
);

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => (
  <div style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '32px 24px',
  }}>
    {Array.from({ length: count }).map((_, i) => (
      <ProductCardSkeleton key={i} />
    ))}
  </div>
);
