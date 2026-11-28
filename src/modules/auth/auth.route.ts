import { Router } from "express";
import { authController } from "./auth.controller";

const router = Router();

// Signup
router.post("/signup", authController.registerUser);

// Login
router.post("/login", authController.loginUser);

export const authRoute = router;