import { z } from "zod";

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters long"),
    role: z.enum(["user", "admin"]).optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, "Refresh token is required"),
  }),
});

export const googleLoginSchema = z.object({
  body: z.object({
    idToken: z.string().min(1, "ID token is required"),
  }),
});

export const createTodoSchema = z.object({
  body: z.object({
    title: z.string().min(1, "Title is required").trim(),
    description: z.string().trim().optional(),
  }),
});

export const updateTodoSchema = z.object({
  body: z.object({
    title: z.string().min(1, "Title cannot be empty").trim().optional(),
    description: z.string().trim().optional(),
    status: z.enum(["pending", "completed"]).optional(),
  }),
  params: z.object({
    id: z.string().min(1, "ID is required"),
  }),
});

export const todoIdSchema = z.object({
  params: z.object({
    id: z.string().min(1, "ID is required"),
  }),
});

export const todoQuerySchema = z.object({
  query: z.object({
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
    status: z.enum(["pending", "completed"]).optional(),
  }),
});
