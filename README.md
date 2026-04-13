# Backend API REST - Online Store

A complete REST API for managing an online store with authentication, product management, inventory control, and order processing.

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or remote instance)
- npm

## Installation

1. Clone the repository and navigate to the project directory:
```bash
cd backend_api_rest
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and configure:
- `PORT` - Server port (default: 3000)
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRES_IN` - Token expiration time (default: 7d)
- `DATABASE_URL` - MongoDB connection string
- `ADMIN_EMAIL` - Admin email
- `ADMIN_PASSWORD` - Admin password
- `ADMIN_NAME` - Admin name

4. Generate Prisma client:
```bash
npm run prisma:generate
```

5. Push schema to database (MongoDB doesn't use migrations):
```bash
npm run prisma:push
```

6. Seed the database:
```bash
npm run seed
```

## Running the Server

Development mode (with auto-reload):
```bash
npm run dev
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (Protected)
- `GET /api/auth/me` - Get authenticated user information (Protected)

### Users

- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID (Admin or own user)
- `PUT /api/users/:id` - Update user (Admin or own user)
- `DELETE /api/users/:id` - Delete user (Admin only)

### Categories

- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get category by ID
- `POST /api/categories` - Create category (Admin only)
- `PUT /api/categories/:id` - Update category (Admin only)
- `DELETE /api/categories/:id` - Delete category (Admin only)

### Products

- `GET /api/products` - Get all products (with pagination, search, filters)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Inventory

- `GET /api/inventory` - Get all inventory (Admin only)
- `GET /api/inventory/:productId` - Get inventory by product ID (Admin only)
- `PUT /api/inventory/:productId` - Update inventory (Admin only)
- `PATCH /api/inventory/:productId/adjust` - Adjust inventory (Admin only)

### Orders

- `POST /api/orders` - Create new order (Protected)
- `GET /api/orders` - Get user orders (Protected)
- `GET /api/orders/:id` - Get order by ID (Protected)
- `PUT /api/orders/:id/status` - Update order status (Admin only)


