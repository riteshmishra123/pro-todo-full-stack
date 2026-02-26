# Developer Documentation - Assignment Mapping

This document maps the assignment requirements to the specific implementation details in the codebase.

## Backend Requirements

### 1. Clean Architecture
- **Location**: Entire `/src/backend` directory.
- **Implementation**: The project follows a layered architecture:
  - `models/`: Mongoose schemas (User, Todo, RefreshToken).
  - `services/`: Business logic and database interactions.
  - `controllers/`: Request handling and response formatting.
  - `routes/`: API endpoint definitions.
  - `middlewares/`: Auth, error, and validation logic.
  - `utils/`: Helper classes (ApiError) and schemas (Zod).
- **Reasoning**: Separation of concerns makes the codebase maintainable and testable.

### 2. JWT Authentication (Access + Refresh Tokens)
- **Location**: `src/backend/services/authService.ts` (`generateTokens`, `refresh`).
- **Implementation**: 
  - Access Token: 15m expiry (configurable via `.env`).
  - Refresh Token: 7d expiry.
  - Refresh tokens are hashed using bcrypt before being stored in MongoDB for security.
  - Token rotation is implemented: old refresh tokens are deleted upon successful refresh.
- **Security Considerations**: Hashing refresh tokens ensures that even if the database is compromised, attackers cannot use the tokens directly.

### 3. IDOR Protection
- **Location**: `src/backend/services/todoService.ts` (all functions).
- **Implementation**: Every database query for Todos includes the `owner` field (e.g., `Todo.findOne({ _id: todoId, owner: userId })`).
- **Explanation**: This ensures that a user can only view, update, or delete their own tasks, even if they guess another user's Todo ID.

### 4. Password Hashing
- **Location**: `src/backend/models/User.ts` (pre-save hook).
- **Implementation**: Uses `bcryptjs` with 10 salt rounds.
- **Why bcrypt**: It's a slow hashing algorithm designed to be resistant to brute-force and rainbow table attacks.

### 5. Input Validation
- **Location**: `src/backend/middlewares/validateMiddleware.ts` and `src/backend/utils/schemas.ts`.
- **Implementation**: Uses `Zod` to define strict schemas for request bodies, params, and queries.
- **Security Consideration**: Prevents malformed data and common injection attacks by enforcing strict types and formats.

### 6. Security Headers & Rate Limiting
- **Location**: `server.ts`.
- **Implementation**: 
  - `helmet`: Sets various security-related HTTP headers.
  - `express-rate-limit`: Limits requests from a single IP to prevent brute-force attacks (100 requests per 15 mins by default).
  - `cors`: Configured to allow specific origins.

### 7. Global Error Handling
- **Location**: `src/backend/middlewares/errorMiddleware.ts` and `src/backend/utils/ApiError.ts`.
- **Implementation**: A centralized middleware catches all errors and returns a consistent JSON response. In development, it includes stack traces; in production, it hides internal details.

---

## Frontend Requirements

### 1. Axios Interceptor & Auto Token Refresh
- **Location**: `src/api/axios.ts`.
- **Implementation**: 
  - Request interceptor injects the Bearer token.
  - Response interceptor catches 401 errors, attempts to refresh the token using the stored refresh token, and retries the original request if successful.
- **Security Consideration**: Access tokens are short-lived, reducing the window of opportunity if stolen.

### 2. Protected Routes
- **Location**: `src/components/ProtectedRoute.tsx` and `src/App.tsx`.
- **Implementation**: A wrapper component checks for the existence of a user in the AuthContext. If not found, it redirects to the login page.

### 3. Modern UI & Responsive Design
- **Location**: Throughout `/src/pages` and `/src/components`.
- **Implementation**: Built with TailwindCSS and Framer Motion for smooth transitions. The layout is mobile-first and responsive.

### 4. Loading & Error States
- **Location**: `src/pages/Dashboard.tsx`, `src/pages/Login.tsx`.
- **Implementation**: State variables (`loading`, `error`) are used to show spinners and alert messages during API calls.

---

## Documentation Requirements

### 1. Swagger (OpenAPI)
- **Location**: `src/backend/config/swagger.ts` and route files.
- **Implementation**: Integrated using `swagger-ui-express`. Documentation is generated from JSDoc comments in the route files.
- **Access**: Available at `/api-docs`.

### 2. README.md
- **Location**: Root directory.
- **Content**: Comprehensive guide covering setup, auth flow, and API endpoints.
