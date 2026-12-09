
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth-routes.js";
import eventRoutes from "./routes/event-routes.js";

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
  })
);

app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  return res.status(200).json({
    status: "ok",
    time: new Date().toISOString(),
    student: process.env.STUDENT_NUMBER,
  });
});

// Authentication routes
app.use("/auth", authRoutes);

// Event routes
app.use("/events", eventRoutes);

// Bulunmayan adresler
app.use((req, res) => {
  return res.status(404).json({
    error: {
      message: "Route not found",
    },
  });
});

// Merkezi hata yakalama middleware'i
app.use((err, req, res, next) => {
  console.error(err.message);

  return res.status(500).json({
    error: {
      message: "Server error",
    },
  });
});

export default app;
