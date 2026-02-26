# API Request Examples

This document provides sample `curl` commands for interacting with the ProTodo API.

## Base URL
`http://localhost:3000/api`

## Authentication

### 1. Register a new user
```bash
curl -X POST http://localhost:3000/api/auth/register \
-H "Content-Type: application/json" \
-d '{
  "email": "user@example.com",
  "password": "password123"
}'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
-H "Content-Type: application/json" \
-d '{
  "email": "user@example.com",
  "password": "password123"
}'
```

### 3. Refresh Token
```bash
curl -X POST http://localhost:3000/api/auth/refresh \
-H "Content-Type: application/json" \
-d '{
  "refreshToken": "YOUR_REFRESH_TOKEN_HERE"
}'
```

## Todos (Protected)
*Note: Replace `YOUR_ACCESS_TOKEN` with the token received from login/register.*

### 4. Create a Todo
```bash
curl -X POST http://localhost:3000/api/todos \
-H "Content-Type: application/json" \
-H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
-d '{
  "title": "Buy groceries",
  "description": "Milk, eggs, and bread"
}'
```

### 5. Get All Todos (with Pagination & Filtering)
```bash
curl -X GET "http://localhost:3000/api/todos?page=1&limit=5&status=pending" \
-H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 6. Update a Todo
```bash
curl -X PUT http://localhost:3000/api/todos/TODO_ID_HERE \
-H "Content-Type: application/json" \
-H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
-d '{
  "status": "completed"
}'
```

### 7. Delete a Todo
```bash
curl -X DELETE http://localhost:3000/api/todos/TODO_ID_HERE \
-H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```
