/**
 * UCA Universal App — Strict Role-Based Access Control (RBAC) Middleware
 *
 * Parses outbound JWT payloads and checks user privilege parameters.
 * Supports three tiers → user | admin | superadmin.
 *
 * Usage (single role):
 *   router.get("/profile", authenticate("user"), handler);
 *
 * Usage (multiple allowed roles):
 *   router.delete("/users/:id", authenticate("superadmin", "admin"), handler);
 */

import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface JwtPayload {
  sub: string;            // user UUID
  role: "user" | "admin" | "superadmin";
  iat?: number;
  exp?: number;
}

// Augment the Express Request object so downstream handlers can read `req.user`
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const JWT_SECRET = process.env.JWT_SECRET ?? "uca-app-fallback-secret-do-not-use-in-production";
const TOKEN_PREFIX = "Bearer ";

// ---------------------------------------------------------------------------
// Middleware factory
// ---------------------------------------------------------------------------

/**
 * Returns an Express middleware function that enforces authentication and the
 * supplied set of permitted roles.
 *
 * @param allowedRoles - one or more roles that are allowed to access the route.
 *                       At least one role must be supplied.
 */
export function authenticate(...allowedRoles: Array<JwtPayload["role"]>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    // --- 1. Extract token ---------------------------------------------------
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({
        error: "UNAUTHORIZED",
        message: "Missing Authorization header.",
      });
      return;
    }

    if (!authHeader.startsWith(TOKEN_PREFIX)) {
      res.status(401).json({
        error: "UNAUTHORIZED",
        message: "Authorization header must use Bearer scheme.",
      });
      return;
    }

    const token = authHeader.slice(TOKEN_PREFIX.length).trim();
    if (!token) {
      res.status(401).json({
        error: "UNAUTHORIZED",
        message: "Token is empty.",
      });
      return;
    }

    // --- 2. Verify & decode -------------------------------------------------
    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    } catch (err) {
      const message =
        err instanceof jwt.TokenExpiredError
          ? "Token has expired."
          : err instanceof jwt.JsonWebTokenError
            ? "Token is invalid."
            : "Token verification failed.";

      res.status(401).json({ error: "UNAUTHORIZED", message });
      return;
    }

    // --- 3. Validate payload shape ------------------------------------------
    if (!decoded.sub || !decoded.role) {
      res.status(401).json({
        error: "UNAUTHORIZED",
        message: "Token payload is malformed — missing sub or role.",
      });
      return;
    }

    const validRoles: Array<JwtPayload["role"]> = ["user", "admin", "superadmin"];
    if (!validRoles.includes(decoded.role)) {
      res.status(401).json({
        error: "UNAUTHORIZED",
        message: `Unknown role "${decoded.role}".`,
      });
      return;
    }

    // --- 4. RBAC gate -------------------------------------------------------
    if (allowedRoles.length > 0 && !allowedRoles.includes(decoded.role)) {
      res.status(403).json({
        error: "FORBIDDEN",
        message: `Insufficient privileges. Required one of: ${allowedRoles.join(", ")}.`,
      });
      return;
    }

    // --- 5. Attach user & proceed -------------------------------------------
    req.user = decoded;
    next();
  };
}