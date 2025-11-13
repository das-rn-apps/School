import { Request, Response } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { env } from "../config/env.js";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function login(req: Request, res: Response) {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.format());
  const { email, password } = parsed.data;
  // Dev fallback when MongoDB is not configured
  if (!env.mongoUri) {
    if (email === "admin@school.com" && password === "password") {
      const token = jwt.sign(
        { id: "dev-admin", role: "admin", email },
        env.jwtSecret,
        { expiresIn: "2h" }
      );
      return res.json({
        token,
        user: { id: "dev-admin", name: "Admin", role: "admin" },
      });
    }
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });
  const token = jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    env.jwtSecret,
    { expiresIn: "2h" }
  );
  return res.json({
    token,
    user: { id: user._id, name: user.name, role: user.role },
  });
}

const SignupSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["admin", "teacher", "accountant"]),
});

export async function signup(req: Request, res: Response) {
  const parsed = SignupSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.format());

  const { name, email, password, role } = parsed.data;

  try {
    // 🧩 Dev fallback when MongoDB is not configured
    if (!env.mongoUri) {
      if (email === "admin@school.com") {
        const token = jwt.sign(
          { id: "dev-admin", role: "admin", email },
          env.jwtSecret,
          { expiresIn: "2h" }
        );
        return res.json({
          token,
          user: { id: "dev-admin", name: "Admin", role: "admin" },
        });
      }
      return res
        .status(400)
        .json({ message: "Cannot register new users in dev mode" });
    }

    // 🔍 Check if email already exists
    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already registered" });

    // 🔐 Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // 🧾 Create new user
    const user = await User.create({ name, email, passwordHash, role });

    // 🪪 Create JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email },
      env.jwtSecret,
      { expiresIn: "2h" }
    );

    return res.status(201).json({
      token,
      user: { id: user._id, name: user.name, role: user.role },
    });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ message: "Signup failed" });
  }
}
