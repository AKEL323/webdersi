
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user-model.js";

// POST /auth/register
// Yeni kullanıcı kaydeder.
export async function register(req, res, next) {
  try {
    const body = req.body;

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        error: {
          message: "Name, email and password are required",
        },
      });
    }

    const { name, email, password } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        error: {
          message: "Name, email and password are required",
        },
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: {
          message: "Password must be at least 6 characters",
        },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        error: {
          message: "Email already registered",
        },
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
    });

    return res.status(201).json(newUser);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: {
          message: "Email already registered",
        },
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        error: {
          message: "Invalid user data",
        },
      });
    }

    return next(error);
  }
}

// POST /auth/login
// Kullanıcı bilgilerini doğrular ve JWT üretir.
export async function login(req, res, next) {
  try {
    const body = req.body;

    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        error: {
          message: "Email and password are required",
        },
      });
    }

    const { email, password } = body;

    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        error: {
          message: "Email and password are required",
        },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(401).json({
        error: {
          message: "Invalid email or password",
        },
      });
    }

    const passwordIsValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!passwordIsValid) {
      return res.status(401).json({
        error: {
          message: "Invalid email or password",
        },
      });
    }

    const token = jwt.sign(
      {
        sub: user._id.toString(),
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN,
      }
    );

    return res.status(200).json({
      token,
      user,
    });
  } catch (error) {
    return next(error);
  }
}

// GET /auth/me
// Token sahibinin kullanıcı bilgilerini getirir.
export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(401).json({
        error: {
          message: "Unauthorized",
        },
      });
    }

    return res.status(200).json(user);
  } catch (error) {
    return next(error);
  }
}
