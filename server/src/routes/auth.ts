/**
 * UCA Universal App — Authentication Router
 *
 * Provides:
 *   POST /api/auth/register  — Register a new user (email + password)
 *   POST /api/auth/login     — Authenticate and receive access/refresh tokens
 *
 * Registration generates a secure 6-digit OTP code (simulated) and stores a
 * bcryptjs-hashed password. Login verifies the hash and issues structured
 * JWT access + refresh tokens containing the user's role.
 */

import { Router, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import db from "../db.js";
import type { AuthPayload } from "../middleware/auth.js";

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

const router = Router();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const SALT_ROUNDS = 12;
const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_EXPIRY = "7d";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      "[auth] FATAL: JWT_SECRET environment variable is not set.",
    );
  }
  return secret;
}

/**
 * Simulates generating a secure 6-digit OTP code.
 * In production this would be sent via email/SMS; here we log it to the
 * console and return it for testing.
 */
function generateOtp(): string {
  const code = crypto.randomInt(100_000, 999_999).toString();
  console.log(`[auth] OTP for registration: ${code}`); // simulated delivery
  return code;
}

/**
 * Issues an access token (short-lived) containing user role info.
 */
function signAccessToken(payload: Omit<AuthPayload, "iat" | "exp">): string {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: ACCESS_TOKEN_EXPIRY,
  });
}

/**
 * Issues a refresh token (long-lived) containing minimal user info.
 */
function signRefreshToken(userId: string, role: AuthPayload["role"]): string {
  return jwt.sign(
    { sub: userId, role, type: "refresh" } satisfies Partial<AuthPayload>,
    getJwtSecret(),
    { expiresIn: REFRESH_TOKEN_EXPIRY },
  );
}

// ---------------------------------------------------------------------------
// POST /register
// ---------------------------------------------------------------------------

/**
 * Request body:
 *   { email: string; password: string }
 *
 * Steps:
 *   1. Validate required fields.
 *   2. Check for duplicate email.
 *   3. Hash the password with bcryptjs.
 *   4. Simulate OTP generation (6-digit code).
 *   5. Insert the user into the database.
 *   6. Return success with the created user id.
 */
interface RegisterRequest {
  email: string;
  password: string;
}

interface RegisterResponse {
  success: boolean;
  message: string;
  userId?: string;
  otp?: string;
}

router.post(
  "/register",
  async (req: Request<unknown, RegisterResponse, RegisterRequest>, res: Response<RegisterResponse>): Promise<void> => {
    try {
      const { email, password } = req.body;

      // --- Validate input ---------------------------------------------------
      if (!email || !password) {
        res.status(400).json({
          success: false,
          message: "Email and password are required.",
        });
        return;
      }

      if (typeof email !== "string" || typeof password !== "string") {
        res.status(400).json({
          success: false,
          message: "Email and password must be strings.",
        });
        return;
      }

      const emailTrimmed = email.trim().toLowerCase();

      // Basic email format check
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
        res.status(400).json({
          success: false,
          message: "Invalid email format.",
        });
        return;
      }

      if (password.length < 8) {
        res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters.",
        });
        return;
      }

      // --- Check for duplicate email ----------------------------------------
      const existing = await db.query<{ id: string }>(
        "SELECT id FROM users WHERE email = $1 LIMIT 1",
        [emailTrimmed],
      );

      if (existing.rows.length > 0) {
        res.status(409).json({
          success: false,
          message: "An account with this email already exists.",
        });
        return;
      }

      // --- Hash password & generate OTP -------------------------------------
      const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
      const otp = generateOtp();

      // --- Insert user ------------------------------------------------------
      const result = await db.query<{ id: string }>(
        `INSERT INTO users (email, password_hash)
         VALUES ($1, $2)
         RETURNING id`,
        [emailTrimmed, passwordHash],
      );

      const userId = result.rows[0].id;

      console.log(`[auth] User registered: ${userId} (${emailTrimmed})`);

      res.status(201).json({
        success: true,
        message: "Registration successful. Please verify your email with the OTP code.",
        userId,
        otp, // In production, remove OTP from the response body
      });
    } catch (error: unknown) {
      console.error("[auth] Registration error:", error);
      res.status(500).json({
        success: false,
        message: "An internal error occurred during registration.",
      });
    }
  },
);

// ---------------------------------------------------------------------------
// POST /login
// ---------------------------------------------------------------------------

/**
 * Request body:
 *   { email: string; password: string }
 *
 * Steps:
 *   1. Validate required fields.
 *   2. Look up user by email.
 *   3. Compare password hash with bcryptjs.
 *   4. Sign structured access + refresh tokens.
 *   5. Return the tokens and user metadata.
 */
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  message: string;
  accessToken?: string;
  refreshToken?: string;
  user?: {
    id: string;
    email: string;
    role: AuthPayload["role"];
  };
}

interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  role: AuthPayload["role"];
}

router.post(
  "/login",
  async (req: Request<unknown, LoginResponse, LoginRequest>, res: Response<LoginResponse>): Promise<void> => {
    try {
      const { email, password } = req.body;

      // --- Validate input ---------------------------------------------------
      if (!email || !password) {
        res.status(400).json({
          success: false,
          message: "Email and password are required.",
        });
        return;
      }

      if (typeof email !== "string" || typeof password !== "string") {
        res.status(400).json({
          success: false,
          message: "Email and password must be strings.",
        });
        return;
      }

      const emailTrimmed = email.trim().toLowerCase();

      // --- Look up user -----------------------------------------------------
      const result = await db.query<UserRow>(
        "SELECT id, email, password_hash, role FROM users WHERE email = $1 LIMIT 1",
        [emailTrimmed],
      );

      if (result.rows.length === 0) {
        res.status(401).json({
          success: false,
          message: "Invalid email or password.",
        });
        return;
      }

      const user = result.rows[0];

      // --- Verify password --------------------------------------------------
      const passwordValid = await bcrypt.compare(password, user.password_hash);

      if (!passwordValid) {
        res.status(401).json({
          success: false,
          message: "Invalid email or password.",
        });
        return;
      }

      // --- Issue tokens -----------------------------------------------------
      const tokenPayload: Omit<AuthPayload, "iat" | "exp"> = {
        sub: user.id,
        role: user.role,
        email: user.email,
      };

      const accessToken = signAccessToken(tokenPayload);
      const refreshToken = signRefreshToken(user.id, user.role);

      console.log(`[auth] User logged in: ${user.id} (${user.email})`);

      res.status(200).json({
        success: true,
        message: "Login successful.",
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
        },
      });
    } catch (error: unknown) {
      console.error("[auth] Login error:", error);
      res.status(500).json({
        success: false,
        message: "An internal error occurred during login.",
      });
    }
  },
);

export default router;