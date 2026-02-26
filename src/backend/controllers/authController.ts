import { Request, Response, NextFunction } from "express";
import * as authService from "../services/authService.ts";
import { catchAsync } from "../utils/ApiError.ts";

export const register = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
  res.status(201).json({
    status: "success",
    data: result,
  });
});

export const login = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.login(req.body);
  res.status(200).json({
    status: "success",
    data: result,
  });
});

export const refresh = catchAsync(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  const result = await authService.refresh(refreshToken);
  res.status(200).json({
    status: "success",
    data: result,
  });
});

export const googleLogin = catchAsync(async (req: Request, res: Response) => {
  const { idToken } = req.body;
  const result = await authService.googleLogin(idToken);
  res.status(200).json({
    status: "success",
    data: result,
  });
});

export const logout = catchAsync(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  await authService.logout(refreshToken);
  res.status(200).json({
    status: "success",
    message: "Logged out successfully",
  });
});
