import React, { Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

import { HomePage } from '@/pages/HomePage';
import { ShopPage } from '@/pages/ShopPage';
import { ProductPage } from '@/pages/ProductPage';
import { LoginPage, RegisterPage } from '@/pages/AuthPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { OrdersPage, OrderDetailPage } from '@/pages/OrdersPage';
import { AdminPage } from '@/pages/admin/AdminPage';
import { AdminProductForm } from '@/pages/admin/AdminProductForm';
import { AdminCategoryForm } from '@/pages/admin/AdminCategoryForm';

const App: React.FC = () => (
  <>
    <Navbar />
    <CartDrawer />
    <Suspense fallback={<div style={{ height: '100vh' }} />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/product/:slug" element={<ProductPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <OrderDetailPage />
            </ProtectedRoute>
          }
        />
        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products/new"
          element={
            <ProtectedRoute adminOnly>
              <AdminProductForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/products/:id/edit"
          element={
            <ProtectedRoute adminOnly>
              <AdminProductForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/categories/new"
          element={
            <ProtectedRoute adminOnly>
              <AdminCategoryForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/categories/:id/edit"
          element={
            <ProtectedRoute adminOnly>
              <AdminCategoryForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={
            <div style={{ padding: '120px 40px', textAlign: 'center' }}>
              <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '4rem', fontWeight: 300 }}>404</h1>
              <p style={{ color: '#6b6660', marginTop: '12px' }}>Page not found</p>
              <a href="/" style={{ display: 'inline-block', marginTop: '24px', fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'underline' }}>
                Return Home
              </a>
            </div>
          }
        />
      </Routes>
    </Suspense>
    <Footer />
    <Toaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: '#0a0a0a',
          color: '#f9f8f6',
          fontSize: '13px',
          fontFamily: 'DM Sans, sans-serif',
          borderRadius: '0',
        },
      }}
    />
  </>
);

export default App;
