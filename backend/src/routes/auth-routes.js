
import { Router } from "express";

import {
  register,
  login,
  getMe,
} from "../controllers/auth-controller.js";

import { authMiddleware } from "../middleware/auth.js";

const router = Router();

// POST /auth/register
router.post("/register", register);

// POST /auth/login
router.post("/login", login);

// GET /auth/me
// Önce token doğrulanır, sonra kullanıcı bilgisi getirilir.
router.get("/me", authMiddleware, getMe);

export default router;
