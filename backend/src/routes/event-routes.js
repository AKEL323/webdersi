
import { Router } from "express";

import {
  getEvents,
  getUpcomingEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../controllers/event-controller.js";

import { authMiddleware } from "../middleware/auth.js";

const router = Router();

// GET rotaları herkese açık.
router.get("/", getEvents);

router.get("/upcoming", getUpcomingEvents);

router.get("/:id", getEventById);

// POST: Token zorunlu.
router.post("/", authMiddleware, createEvent);

// PATCH: Token zorunlu.
router.patch("/:id", authMiddleware, updateEvent);

// DELETE: Token zorunlu.
router.delete("/:id", authMiddleware, deleteEvent);

export default router;
