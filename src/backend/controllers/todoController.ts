import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware.ts";
import * as todoService from "../services/todoService.ts";
import { catchAsync } from "../utils/ApiError.ts";

export const createTodo = catchAsync(async (req: AuthRequest, res: Response) => {
  const todo = await todoService.createTodo(req.user.id, req.body);
  res.status(201).json({
    status: "success",
    data: todo,
  });
});

export const getTodos = catchAsync(async (req: AuthRequest, res: Response) => {
  const result = await todoService.getTodos(req.user.id, req.query);
  res.status(200).json({
    status: "success",
    ...result,
  });
});

export const getTodoById = catchAsync(async (req: AuthRequest, res: Response) => {
  const todo = await todoService.getTodoById(req.user.id, req.params.id);
  res.status(200).json({
    status: "success",
    data: todo,
  });
});

export const updateTodo = catchAsync(async (req: AuthRequest, res: Response) => {
  const todo = await todoService.updateTodo(req.user.id, req.params.id, req.body);
  res.status(200).json({
    status: "success",
    data: todo,
  });
});

export const deleteTodo = catchAsync(async (req: AuthRequest, res: Response) => {
  await todoService.deleteTodo(req.user.id, req.params.id);
  res.status(204).json({
    status: "success",
    data: null,
  });
});
