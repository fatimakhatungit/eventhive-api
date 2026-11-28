
import type { Request, Response } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sencResponse";

// Signup Controller
const registerUser = async (req: Request, res: Response) => {
  const result = await authService.registerUserIntoDB(req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "User registered successfully!",
    data: result,
  });
};

// Login Controller
const loginUser = async (req: Request, res: Response) => {
  const result = await authService.loginUserIntoDB(req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "User login successfully!",
    data: result,
  });
};

export const authController = {
  registerUser,
  loginUser,
};
