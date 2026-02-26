import Todo, { ITodo } from "../models/Todo.ts";
import { ApiError } from "../utils/ApiError.ts";
import mongoose from "mongoose";

export const createTodo = async (userId: string, todoData: any) => {
  return await Todo.create({
    ...todoData,
    owner: userId,
  });
};

export const getTodos = async (userId: string, query: any) => {
  const page = parseInt(query.page) || 1;
  const limit = parseInt(query.limit) || 10;
  const skip = (page - 1) * limit;

  const filter: any = { owner: userId };
  if (query.status) {
    filter.status = query.status;
  }

  const todos = await Todo.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Todo.countDocuments(filter);

  return {
    todos,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

export const getTodoById = async (userId: string, todoId: string) => {
  if (!mongoose.Types.ObjectId.isValid(todoId)) {
    throw new ApiError("Invalid Todo ID", 400);
  }

  const todo = await Todo.findOne({ _id: todoId, owner: userId });
  if (!todo) {
    throw new ApiError("Todo not found", 404);
  }

  return todo;
};

export const updateTodo = async (userId: string, todoId: string, updates: any) => {
  if (!mongoose.Types.ObjectId.isValid(todoId)) {
    throw new ApiError("Invalid Todo ID", 400);
  }

  const todo = await Todo.findOneAndUpdate(
    { _id: todoId, owner: userId },
    updates,
    { new: true, runValidators: true }
  );

  if (!todo) {
    throw new ApiError("Todo not found", 404);
  }

  return todo;
};

export const deleteTodo = async (userId: string, todoId: string) => {
  if (!mongoose.Types.ObjectId.isValid(todoId)) {
    throw new ApiError("Invalid Todo ID", 400);
  }

  const todo = await Todo.findOneAndDelete({ _id: todoId, owner: userId });
  if (!todo) {
    throw new ApiError("Todo not found", 404);
  }

  return todo;
};
