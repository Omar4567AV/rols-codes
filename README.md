# Rol's Codes - Full-Stack E-commerce System

## Overview
A complete full-stack e-commerce application integrating a modern React frontend with a secure Node.js/Express backend, powered by PostgreSQL and Prisma.

## Key Features
- **Authentication:** JWT-based auth with Role-Based Access Control (User/Admin).
- **Product Management:** Full CRUD operations with Cloudinary image upload integration.
- **E-commerce Core:** Transactional order processing, inventory management, and price recalculation.
- **Admin Portal:** Business intelligence dashboard with analytics, stock alerts, and sales trends.
- **Reviews:** Verified-purchase review system with aggregated ratings.

## Folder Structure
- `/client`: React + Vite frontend.
- `/server`: Node.js + Express + Prisma backend.

## Getting Started
1. **Database:** Ensure PostgreSQL is running and set up your `.env` files using `.env.example`.
2. **Setup:** Run `npm install` in both `/client` and `/server`.
3. **Migrate:** Run `npx prisma migrate dev` in `/server`.
4. **Seed:** Run `npm run seed:admin` in `/server`.
5. **Develop:** Use `npm run dev` in both directories to start the full stack.

*Note: Environment files containing sensitive credentials are ignored by Git.*
