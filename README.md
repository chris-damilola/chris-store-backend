# E-Commerce Backend API

A RESTful backend API for an e-commerce platform, built with **Node.js, Express.js, and MongoDB**. The API provides product management, admin authentication, order processing, inventory management, image uploads, and business information management.

The project demonstrates practical backend development skills, including REST API design, database modeling, authentication, protected routes, transaction-based inventory management, and third-party service integration.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Order and Inventory Management](#order-and-inventory-management)
- [Deployment](#deployment)
- [Future Improvements](#future-improvements)
- [Author](#author)

## Project Overview

This project is the backend service for a small-business e-commerce platform.

It provides APIs that allow customers to browse products and place orders without creating an account, while administrators can securely manage products, monitor orders, update order statuses, and manage business information.

The application uses MongoDB for data persistence, JWT for admin authentication, and Cloudinary for product image storage.

## Features

### Product Management

- Create, retrieve, update, and delete products.
- Upload and manage product images using Cloudinary.
- Search products by name and keywords.
- Filter products by category and price.
- Sort products by different criteria.
- Pagination for product listings.
- Manage product sizes, colours, prices, and general stock quantities.

### Admin Authentication

- Secure admin login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected administrative routes.

### Order Management

- Allow customers to place orders without creating accounts.
- Store customer contact and delivery information.
- Retrieve and manage customer orders.
- Update order statuses.
- Track payment statuses.
- Confirm and cancel orders.
- Contact customers through WhatsApp.

### Inventory Management

- Validate product availability when orders are confirmed.
- Automatically deduct stock when an order is confirmed.
- Restore stock when a confirmed order is cancelled.
- Use MongoDB transactions to maintain data consistency during inventory updates.

### Business Information Management

- Retrieve and update business information.
- Manage business contact details and social media links.

## Tech Stack

| Technology   | Purpose                         |
| ------------ | ------------------------------- |
| Node.js      | JavaScript runtime              |
| Express.js   | Backend framework               |
| MongoDB      | NoSQL database                  |
| Mongoose     | MongoDB object modeling         |
| JWT          | Admin authentication            |
| bcryptjs     | Password hashing                |
| Cloudinary   | Image storage and management    |
| Multer       | File upload handling            |
| CORS         | Cross-origin resource sharing   |
| dotenv       | Environment variable management |
| Railway      | Backend deployment              |
| Git & GitHub | Version control                 |

## Project Structure

```text
backend/
│
├── src/
│   ├── auth/
│   │   ├── authController.js
|   |   └── authRoutes.js
│   │
│   ├── config/
│   │   ├── db.js
|   |   └── cloudinary.js
│   │
│   ├── controllers/
│   │   ├── productController.js
|   |   ├── businessController.js
|   |   ├── uploadController.js
│   │   └── orderController.js
│   │
│   ├── middleware/
|   |   ├── authMiddleware.js
│   │   └── upload.js
│   │
│   ├── models/
|   |   ├── admin.js
│   │   ├── product.js
│   │   ├── business.js
│   │   └── order.js
│   │
│   ├── routes/
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── uploadRoutes.js
│   │   └── businessRoutes.js
│   │
|   ├── utils/
|   |   └── businessValidation.js
|   |
│   └── app.js
│
├── createAdmin.js
├── server.js
├── package.json
├── package-lock.json
├── .env.example
├── .env
└── README.md

```

_Note: Adjust the structure above if your actual folder or file names differ._

## Getting Started

Follow these instructions to run the backend locally.

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB Atlas account or a MongoDB instance
- Cloudinary account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/chris-damilola/chris-store-backend.git
```

### 2. Navigate to the Backend Directory

```bash
cd YOUR_PROJECT_NAME/backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the backend root directory and add the required environment variables.

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

FRONTEND_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Never commit your `.env` file or expose your database credentials, JWT secret, or Cloudinary API secret.

### 5. Create an Admin Account

Configure the following variables temporarily in your environment:

```env
ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_secure_password
```

Run:

```bash
npm run create-admin
```

Remove the temporary admin password from your environment after creating the account.

### 6. Start the Development Server

```bash
npm run dev
```

The backend should start at:

```text
http://localhost:5000
```

Health check endpoint:

```text
http://localhost:5000/api/health
```

## API Endpoints

Base URL:

```text
/api
```

### Health Check

| Method | Endpoint      | Description         |
| ------ | ------------- | ------------------- |
| GET    | `/api/health` | Check server health |

### Authentication

| Method | Endpoint          | Access | Description |
| ------ | ----------------- | ------ | ----------- |
| POST   | `/api/auth/login` | Public | Admin login |

### Products

| Method | Endpoint            | Access | Description          |
| ------ | ------------------- | ------ | -------------------- |
| GET    | `/api/products`     | Public | Get all products     |
| GET    | `/api/products/:id` | Public | Get a single product |
| POST   | `/api/products`     | Admin  | Create a product     |
| PUT    | `/api/products/:id` | Admin  | Update a product     |
| DELETE | `/api/products/:id` | Admin  | Delete a product     |

Product listing supports search, filtering, sorting, and pagination through query parameters.

Example:

```text
/api/products?page=1&limit=10
```

### Orders

| Method | Endpoint                  | Access | Description             |
| ------ | ------------------------- | ------ | ----------------------- |
| POST   | `/api/orders`             | Public | Create an order         |
| GET    | `/api/orders`             | Admin  | Retrieve all orders     |
| GET    | `/api/orders/:id`         | Admin  | Retrieve a single order |
| PATCH  | `/api/orders/:id/confirm` | Admin  | Confirm an order        |
| PATCH  | `/api/orders/:id/cancel`  | Admin  | Cancel an order         |
| PATCH  | `/api/orders/:id/status`  | Admin  | Update order status     |
| PATCH  | `/api/orders/:id/payment` | Admin  | Update payment status   |

### Image Uploads

| Method | Endpoint       | Access | Description                 |
| ------ | -------------- | ------ | --------------------------- |
| POST   | `/api/uploads` | Admin  | Upload images to Cloudinary |

### Business Information

| Method | Endpoint        | Access | Description                   |
| ------ | --------------- | ------ | ----------------------------- |
| GET    | `/api/business` | Public | Retrieve business information |
| PUT    | `/api/business` | Admin  | Update business information   |

_Endpoint paths and HTTP methods should be checked against the actual route files before publishing._

## Authentication

The API uses JSON Web Tokens (JWT) to secure administrative endpoints.

The authentication process works as follows:

1. An administrator submits login credentials.
2. The backend verifies the credentials.
3. The password is compared using bcrypt.
4. A JWT is generated after successful authentication.
5. The client includes the token in the Authorization header when accessing protected endpoints.

Example:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Public product browsing and order creation do not require customer authentication.

## Order and Inventory Management

The order management system includes inventory validation and automatic stock updates.

- Customers can submit orders without creating accounts.
- Orders are initially stored with a pending status.
- Stock is checked when an administrator confirms an order.
- Available stock is deducted after successful confirmation.
- Stock is restored if a confirmed order is cancelled.
- MongoDB transactions help ensure that related database updates succeed or fail together.

This approach helps prevent inconsistent inventory records during order processing.

## Deployment

The backend is deployed using Railway.

Deployment configuration includes:

- Production environment variables.
- MongoDB Atlas connection.
- Cloudinary configuration.
- Production frontend URL in CORS settings.
- Railway-assigned application port.
- Health check endpoint for service monitoring.

```

## Future Improvements

Potential improvements include:

- Automated API testing.
- API documentation using Swagger.
- Rate limiting and additional security middleware.
- More comprehensive input validation.
- Automated email notifications.
- Payment gateway integration.
- Improved logging and monitoring.

## Author

Damilola Olusegun Ogunleye

Backend Developer

- GitHub: https://github.com/chris-damilola
- Portfolio: https://chris-portfolio-smoky-zeta.vercel.app/
- LinkedIn: www.linkedin.com/in/damilola-ogunleye-a526603aa

---

If you find this project useful or have suggestions for improvement, feel free to connect or contribute.

```
