# Library Management System API Documentation

## Overview

The Library Management System API provides a comprehensive RESTful interface for managing books, users, and library operations. Built with Node.js, Express, and MongoDB, it supports full CRUD operations, authentication, search, filtering, pagination, and social login.

## Base URL

```
http://localhost:5000/api
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "Error message",
  "details": [...]
}
```

## Endpoints

### Authentication

#### Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "role": "reader" | "admin",
  "credentials": {
    "user": "username_or_email",
    "pass": "password"
  }
}
```

**Response:**
```json
{
  "success": true,
  "user": {...},
  "token": "jwt_token"
}
```

#### Sign Up (Reader)
```http
POST /api/auth/signup
```

**Request Body:**
```json
{
  "credentials": {
    "user": "username",
    "pass": "password",
    "email": "user@example.com"
  }
}
```

#### Google OAuth
```http
POST /api/auth/google
POST /api/auth/google/librarian
```

**Request Body:**
```json
{
  "tokenId": "google_oauth_token"
}
```

#### Password Recovery
```http
POST /api/auth/forgot-password
POST /api/auth/reset-password
POST /api/auth/forgot-username
```

### Books

#### Get All Books (with pagination, search, filtering)
```http
GET /api/books?search=&category=&available=true&page=1&limit=10&sortBy=title&sortOrder=asc
```

**Query Parameters:**
- `search` (string): Search in title, author, or serial number
- `category` (string): Filter by category
- `available` (boolean): Filter by availability
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10, max: 100)
- `sortBy` (string): Sort field (title, author, publicationYear, category)
- `sortOrder` (string): Sort direction (asc, desc)

**Response:**
```json
{
  "books": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 47,
    "itemsPerPage": 10,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

#### Get Single Book
```http
GET /api/books/:serialNumber
```

#### Add Book
```http
POST /api/books
```

**Request Body:**
```json
{
  "book": {
    "serialNumber": "BOOK001",
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "category": "Fiction",
    "shelfLocation": "A1-B2",
    "publicationYear": 1925,
    "description": "A classic American novel...",
    "imageUrl": "https://example.com/image.jpg",
    "available": true
  }
}
```

#### Update Book
```http
PUT /api/books/:serialNumber
```

#### Delete Book
```http
DELETE /api/books/:serialNumber
```

#### Import Books
```http
POST /api/books/import
```

**Request Body:**
```json
{
  "books": [
    {
      "serialNumber": "BOOK002",
      "title": "Another Book",
      "...": "..."
    }
  ]
}
```

### Users

#### Get Readers
```http
GET /api/users/readers?page=1&limit=10&search=
```

#### Get Librarians
```http
GET /api/users/librarians?page=1&limit=10&search=
```

#### Update User
```http
PUT /api/users/:userId
```

#### Delete User
```http
DELETE /api/users/:userId
```

### Checkout Operations

#### Get Checkout Records
```http
GET /api/checkout-records?page=1&limit=10&readerId=&bookSerialNumber=&status=active
```

**Query Parameters:**
- `readerId` (string): Filter by reader
- `bookSerialNumber` (string): Filter by book
- `status` (string): Filter by status (active, returned, all)

#### Checkout Book
```http
POST /api/checkout
```

**Request Body:**
```json
{
  "bookSerialNumber": "BOOK001",
  "readerId": "reader_id"
}
```

#### Return Book
```http
POST /api/return
```

**Request Body:**
```json
{
  "bookSerialNumber": "BOOK001",
  "readerId": "reader_id",
  "password": "user_password"
}
```

#### Delete Checkout Record
```http
DELETE /api/checkout-records/:id
```

### Statistics

#### Get System Statistics
```http
GET /api/statistics
```

**Response:**
```json
{
  "books": {
    "total": 150,
    "available": 120,
    "checkedOut": 30
  },
  "users": {
    "readers": 45,
    "librarians": 5,
    "total": 50
  },
  "checkouts": {
    "active": 30,
    "total": 500
  },
  "popularBooks": [
    {
      "_id": "BOOK001",
      "count": 15
    }
  ]
}
```

### Health Check

#### Health Status
```http
GET /api/health
```

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2025-10-30T13:45:00.000Z",
  "uptime": 3600
}
```

### AI Search

#### Search with Gemini AI
```http
POST /api/search
```

**Request Body:**
```json
{
  "query": "Find books about space exploration",
  "books": [...]
}
```

### Librarian Management

#### Invite Librarian
```http
POST /api/librarians/invite
```

#### Librarian Requests
```http
POST /api/librarian/request
POST /api/librarian/approve
POST /api/librarian/deny
```

## Data Models

### Book
```typescript
interface Book {
  serialNumber: string;
  title: string;
  author: string;
  category: 'Fiction' | 'Science Fiction' | 'Fantasy' | 'Mystery' | 'Non-Fiction' | 'History' | 'Biography';
  shelfLocation: string;
  publicationYear: number;
  description: string;
  imageUrl: string;
  available: boolean;
}
```

### User (Reader)
```typescript
interface Reader {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  provider: 'local' | 'google' | 'apple';
  role?: 'reader';
}
```

### User (Librarian)
```typescript
interface Librarian {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  role: 'Super Admin' | 'Librarian';
  provider: 'local' | 'google' | 'apple';
}
```

### Checkout Record
```typescript
interface CheckoutRecord {
  id: string;
  bookSerialNumber: string;
  readerId: string;
  checkoutDate: string;
  returnDate: string | null;
}
```

## Rate Limiting

API requests are rate-limited to prevent abuse:
- 100 requests per minute per IP for authenticated users
- 20 requests per minute per IP for unauthenticated users

## CORS

Cross-Origin Resource Sharing (CORS) is configured to allow requests from:
- http://localhost:3000
- http://localhost:5173
- http://127.0.0.1:3000
- http://127.0.0.1:5173

## Environment Variables

Required environment variables:

```env
MONGODB_URI=mongodb://localhost:27017/library
JWT_SECRET=your-jwt-secret-key
EMAIL_USER=your-email@example.com
EMAIL_PASS=your-email-password
PORT=5000
```

## Testing

Use the provided test credentials:

### Reader Accounts
- Email: `alice@example.com`, Password: `alice123`
- Email: `bob@example.com`, Password: `bob123`

### Admin Accounts
- Email: `admin@library.com`, Password: `admin123`

### Social Login
- Google: `alice.reader@gmail.com`, `bob.writer@gmail.com`, `susan.admin@gmail.com`
- Apple: `charlie.editor@icloud.com`, `eve.intern@icloud.com`

## Best Practices

1. **Always validate input data** using the provided validation middleware
2. **Handle errors gracefully** with appropriate HTTP status codes
3. **Use pagination** for large datasets (books, users, records)
4. **Include authentication tokens** in all protected endpoints
5. **Use proper HTTP methods** (GET, POST, PUT, DELETE) for different operations
6. **Validate MongoDB ObjectIDs** for user and record operations
7. **Sanitize user input** to prevent injection attacks

## Support

For API support or questions, please refer to the code comments or create an issue in the project repository.