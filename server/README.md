# Rol's Codes E-commerce API

Robust e-commerce backend built with Node.js, Express, PostgreSQL, and Prisma.

## Tech Stack
- **Backend:** Node.js + Express
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Auth:** JWT + bcryptjs
- **Validation:** express-validator
- **Security:** helmet, cors, express-rate-limit

## Prerequisites
- Node.js (v18+)
- PostgreSQL database

## Getting Started

1. **Install Dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Configure Environment:**
   Create a `.env` file based on `.env.example` and provide your database URL and other credentials.

3. **Database Migration:**
   ```bash
   npm run prisma:migrate
   ```

4. **Generate Prisma Client:**
   ```bash
   npm run prisma:generate
   ```

5. **Seed Admin User:**
   ```bash
   npm run seed:admin
   ```

6. **Start Development Server:**
   ```bash
   npm run dev
   ```

## API Endpoints

### Health
- `GET /api/health` - Check API status

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile (Requires JWT)

### Categories
- `GET /api/categories` - List all active categories
- `POST /api/categories` - Create a category (Admin only)
- `PUT /api/categories/:id` - Update a category (Admin only)
- `DELETE /api/categories/:id` - Soft delete a category (Admin only)

### Products
- `GET /api/products` - List all active products with filters
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/slug/:slug` - Get product by slug
- `POST /api/products` - Create a product (Admin only)
- `PUT /api/products/:id` - Update a product (Admin only)
- `DELETE /api/products/:id` - Soft delete a product (Admin only)

### Orders
- `POST /api/orders` - Create a new order
- `GET /api/orders/my-orders` - Get current user's orders
- `GET /api/orders/:id` - Get order details (Owner or Admin)
- `GET /api/orders` - List all orders (Admin only)
- `PUT /api/orders/:id/status` - Update order status (Admin only)

### Reviews
- `GET /api/reviews/product/:productId` - Get reviews for a product
- `POST /api/reviews/product/:productId` - Create a product review (Requires purchase)
- `DELETE /api/reviews/:id` - Delete a review (Owner or Admin)
