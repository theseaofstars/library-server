# Library API Documentation

This document provides information about the API endpoints for the Library Management System.

## Base URL

The base URL for all API requests is: `http://localhost:3000/api`

## Authentication

Some endpoints require authentication. For these endpoints, you need to include an `Authorization` header with a JWT token:

```
Authorization: Bearer <your-token>
```

## Endpoints

### 1. Authentication

#### Register a new user
- **URL**: `/auth/register`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**:
  ```json
  {
    "_id": "64f7d3b3c1a2b3d4e5f6g7h8",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "token": "<jwt-token>"
  }
  ```

#### Login
- **URL**: `/auth/login`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response**:
  ```json
  {
    "_id": "64f7d3b3c1a2b3d4e5f6g7h8",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "token": "<jwt-token>"
  }
  ```

#### Get user profile
- **URL**: `/auth/profile`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Response**:
  ```json
  {
    "_id": "64f7d3b3c1a2b3d4e5f6g7h8",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
  ```

### 2. Books

#### Get all books
- **URL**: `/books`
- **Method**: `GET`
- **Response**:
  ```json
  [
    {
      "_id": "64f7d3b3c1a2b3d4e5f6g7h9",
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald",
      "isbn": "9780743273565",
      "category": "Fiction",
      "description": "A story of wealth, love, and tragedy",
      "coverImage": "https://example.com/cover.jpg",
      "totalCopies": 5,
      "availableCopies": 3,
      "createdAt": "2023-10-01T00:00:00.000Z"
    },
    ...
  ]
  ```

#### Get book by ID
- **URL**: `/books/:id`
- **Method**: `GET`
- **Response**:
  ```json
  {
    "_id": "64f7d3b3c1a2b3d4e5f6g7h9",
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "isbn": "9780743273565",
    "category": "Fiction",
    "description": "A story of wealth, love, and tragedy",
    "coverImage": "https://example.com/cover.jpg",
    "totalCopies": 5,
    "availableCopies": 3,
    "createdAt": "2023-10-01T00:00:00.000Z"
  }
  ```

#### Create book
- **URL**: `/books`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Request Body**:
  ```json
  {
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "isbn": "9780743273565",
    "category": "Fiction",
    "description": "A story of wealth, love, and tragedy",
    "coverImage": "https://example.com/cover.jpg",
    "totalCopies": 5
  }
  ```
- **Response**:
  ```json
  {
    "_id": "64f7d3b3c1a2b3d4e5f6g7h9",
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "isbn": "9780743273565",
    "category": "Fiction",
    "description": "A story of wealth, love, and tragedy",
    "coverImage": "https://example.com/cover.jpg",
    "totalCopies": 5,
    "availableCopies": 5,
    "createdAt": "2023-10-01T00:00:00.000Z"
  }
  ```

#### Update book
- **URL**: `/books/:id`
- **Method**: `PUT`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Request Body**:
  ```json
  {
    "title": "The Great Gatsby (Updated)",
    "author": "F. Scott Fitzgerald",
    "isbn": "9780743273565",
    "category": "Fiction",
    "description": "A story of wealth, love, and tragedy",
    "coverImage": "https://example.com/cover.jpg",
    "totalCopies": 10
  }
  ```
- **Response**:
  ```json
  {
    "_id": "64f7d3b3c1a2b3d4e5f6g7h9",
    "title": "The Great Gatsby (Updated)",
    "author": "F. Scott Fitzgerald",
    "isbn": "9780743273565",
    "category": "Fiction",
    "description": "A story of wealth, love, and tragedy",
    "coverImage": "https://example.com/cover.jpg",
    "totalCopies": 10,
    "availableCopies": 8,
    "createdAt": "2023-10-01T00:00:00.000Z"
  }
  ```

#### Delete book
- **URL**: `/books/:id`
- **Method**: `DELETE`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Response**:
  ```json
  {
    "message": "Book deleted successfully"
  }
  ```

#### Search books
- **URL**: `/books/search?keyword=great&category=Fiction`
- **Method**: `GET`
- **Response**:
  ```json
  [
    {
      "_id": "64f7d3b3c1a2b3d4e5f6g7h9",
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald",
      "isbn": "9780743273565",
      "category": "Fiction",
      "description": "A story of wealth, love, and tragedy",
      "coverImage": "https://example.com/cover.jpg",
      "totalCopies": 5,
      "availableCopies": 3,
      "createdAt": "2023-10-01T00:00:00.000Z"
    },
    ...
  ]
  ```

### 3. Borrow

#### Borrow book
- **URL**: `/borrow/borrow`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Request Body**:
  ```json
  {
    "bookId": "64f7d3b3c1a2b3d4e5f6g7h9",
    "dueDate": "2023-10-15T00:00:00.000Z"
  }
  ```
- **Response**:
  ```json
  {
    "_id": "64f7d3b3c1a2b3d4e5f6g7h0",
    "user": "64f7d3b3c1a2b3d4e5f6g7h8",
    "book": "64f7d3b3c1a2b3d4e5f6g7h9",
    "borrowDate": "2023-10-01T00:00:00.000Z",
    "dueDate": "2023-10-15T00:00:00.000Z",
    "status": "borrowed"
  }
  ```

#### Return book
- **URL**: `/borrow/return`
- **Method**: `POST`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Request Body**:
  ```json
  {
    "borrowId": "64f7d3b3c1a2b3d4e5f6g7h0"
  }
  ```
- **Response**:
  ```json
  {
    "_id": "64f7d3b3c1a2b3d4e5f6g7h0",
    "user": "64f7d3b3c1a2b3d4e5f6g7h8",
    "book": "64f7d3b3c1a2b3d4e5f6g7h9",
    "borrowDate": "2023-10-01T00:00:00.000Z",
    "dueDate": "2023-10-15T00:00:00.000Z",
    "returnDate": "2023-10-10T00:00:00.000Z",
    "status": "returned"
  }
  ```

#### Get user's borrow records
- **URL**: `/borrow/user`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <jwt-token>`
- **Response**:
  ```json
  [
    {
      "_id": "64f7d3b3c1a2b3d4e5f6g7h0",
      "user": "64f7d3b3c1a2b3d4e5f6g7h8",
      "book": {
        "_id": "64f7d3b3c1a2b3d4e5f6g7h9",
        "title": "The Great Gatsby",
        "author": "F. Scott Fitzgerald",
        "isbn": "9780743273565",
        "category": "Fiction"
      },
      "borrowDate": "2023-10-01T00:00:00.000Z",
      "dueDate": "2023-10-15T00:00:00.000Z",
      "status": "borrowed"
    },
    ...
  ]
  ```

#### Get all borrow records (admin only)
- **URL**: `/borrow/all`
- **Method**: `GET`
- **Headers**: `Authorization: Bearer <jwt-token>` (user must have admin role)
- **Response**:
  ```json
  [
    {
      "_id": "64f7d3b3c1a2b3d4e5f6g7h0",
      "user": {
        "_id": "64f7d3b3c1a2b3d4e5f6g7h8",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "book": {
        "_id": "64f7d3b3c1a2b3d4e5f6g7h9",
        "title": "The Great Gatsby",
        "author": "F. Scott Fitzgerald",
        "isbn": "9780743273565",
        "category": "Fiction"
      },
      "borrowDate": "2023-10-01T00:00:00.000Z",
      "dueDate": "2023-10-15T00:00:00.000Z",
      "status": "borrowed"
    },
    ...
  ]
  ```

## Error Handling

All API endpoints return standard HTTP status codes. In case of an error, the response will include a `message` field with a description of the error:

```json
{
  "message": "Error description"
}

Common status codes:
- 400: Bad request
- 401: Unauthorized
- 403: Forbidden
- 404: Not found
- 500: Internal server error
```