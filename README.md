# ProTodo - Full Stack Assignment Project

A production-ready TODO application built with Node.js, Express, TypeScript, MongoDB, and React.

## Project Overview
This project is a secure, scalable, and well-documented TODO application designed to demonstrate senior-level full-stack development practices. It features a robust backend with JWT-based authentication, token rotation, and IDOR protection, paired with a modern, responsive React frontend.

## Tech Stack & Reasoning
- **Backend**:
  - **Node.js & Express**: Industry standard for building scalable REST APIs.
  - **TypeScript**: Ensures type safety and improves developer productivity.
  - **MongoDB & Mongoose**: Flexible NoSQL database with powerful ODM capabilities.
  - **JWT (Access + Refresh Tokens)**: Secure, stateless authentication with token rotation.
  - **Zod**: Schema-based validation for robust input handling.
  - **Helmet & Rate Limit**: Essential security middlewares for production apps.
- **Frontend**:
  - **React (Vite)**: Fast development and optimized production builds.
  - **TailwindCSS**: Utility-first CSS for rapid and consistent UI development.
  - **Axios**: Powerful HTTP client with interceptor support for auth handling.
  - **Framer Motion**: Smooth animations for a premium user experience.

## Setup Instructions

### Prerequisites
- Node.js v20+
- MongoDB instance (local or Atlas)

### 1. Environment Variables
Create a `.env` file in the root directory and populate it based on `.env.example`:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/todo-app
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
```

### 2. Installation
```bash
npm install
```

### 3. Running the Application
- **Development**: `npm run dev` (Starts both backend and frontend via Vite middleware)
- **Production Build**: `npm run build`
- **Production Start**: `npm start`

## Authentication Flow
1. **Login/Register**: User provides credentials. Server returns a short-lived Access Token (15m) and a long-lived Refresh Token (7d).
2. **Storage**: Access token is kept in memory (React state) or localStorage (for demo persistence). Refresh token is stored in localStorage.
3. **API Calls**: The Axios interceptor automatically attaches the Access Token to the `Authorization` header.
4. **Token Refresh**: When the Access Token expires (401 error), the interceptor calls `/api/auth/refresh`. The server verifies the Refresh Token, rotates it (deletes old, issues new), and returns new tokens.
5. **Logout**: The Refresh Token is invalidated in the database.

## API Endpoints

### Auth
- `POST /api/auth/register`: Register new user.
- `POST /api/auth/login`: Authenticate user.
- `POST /api/auth/refresh`: Rotate tokens.
- `POST /api/auth/logout`: Invalidate session.

### Todos (Protected)
- `GET /api/todos`: List todos (supports `page`, `limit`, `status`).
- `POST /api/todos`: Create todo.
- `GET /api/todos/:id`: Get todo details.
- `PUT /api/todos/:id`: Update todo title, description, or status.
- `DELETE /api/todos/:id`: Remove todo.

## Swagger Documentation
Interactive API docs are available at:
`http://localhost:3000/api-docs`

## Security Measures
- **Password Hashing**: Bcrypt with 10 salt rounds.
- **IDOR Protection**: All Todo queries are scoped to the authenticated user's ID.
- **JWT Security**: Hashed refresh tokens in DB, token rotation, and short-lived access tokens.
- **Input Sanitization**: Zod enforces strict schemas on all inputs.
- **Rate Limiting**: Prevents brute-force attacks on API endpoints.
- **Security Headers**: Helmet sets XSS protection, HSTS, etc.

## Folder Structure
- `src/backend/`: Layered architecture (Controllers, Services, Models, Routes).
- `src/frontend/`: React application with Context API for state management.
- `src/tests/`: Integration tests using Jest and Supertest.
