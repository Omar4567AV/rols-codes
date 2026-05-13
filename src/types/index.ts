// ─── Auth ────────────────────────────────────────────────────────────────────

export type UserRole = 'USER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// ─── Category ────────────────────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string;
  imagePublicId?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Product ─────────────────────────────────────────────────────────────────

export interface ProductImage {
  id: string;
  url: string;
  publicId?: string;
  altText?: string;
  sortOrder: number;
}

export interface ProductTag {
  id: string;
  tag: string;
}

export interface Product {
  id: string;
  categoryId: string;
  category: Category;
  name: string;
  slug: string;
  sku?: string;
  description: string;
  priceCents: number;
  currency: string;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  images: ProductImage[];
  tags: ProductTag[];
  reviews?: Review[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

export interface ProductFilters {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  sortBy?: 'price_asc' | 'price_desc' | 'newest';
}

// ─── Review ──────────────────────────────────────────────────────────────────

export interface Review {
  id: string;
  productId: string;
  userId: string;
  user: Pick<User, 'id' | 'name'>;
  rating: number;
  comment?: string;
  createdAt: string;
}

// ─── Cart ─────────────────────────────────────────────────────────────────────

export interface CartItem {
  product: Product;
  quantity: number;
}

// ─── Order ───────────────────────────────────────────────────────────────────

export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type PaymentMethod = 'CASH_ON_DELIVERY' | 'CARD';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';

export interface OrderItem {
  id: string;
  productId?: string;
  productNameSnapshot: string;
  productImageSnapshot?: string;
  unitPriceCentsSnapshot: number;
  quantity: number;
  lineTotalCents: number;
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotalCents: number;
  shippingFeeCents: number;
  totalCents: number;
  shippingName: string;
  shippingPhone: string;
  shippingCountry: string;
  shippingCity: string;
  shippingStreet: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  paymentMethod: PaymentMethod;
  shippingName: string;
  shippingPhone: string;
  shippingCountry: string;
  shippingCity: string;
  shippingStreet: string;
  items: { productId: string; quantity: number }[];
}
