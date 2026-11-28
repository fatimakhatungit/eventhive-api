import { Router } from "express";
import { authController } from "./auth.controller";
import auth from "../../middleware/auth.middleware";

const router = Router();

// Signup
router.post("/signup", authController.registerUser);

// Login
router.post("/login", authController.loginUser);



export const authRoute = router;