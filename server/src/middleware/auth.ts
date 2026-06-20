/**
 * UCA Universal App — Role-Based Access Control (RBAC) Middleware
 *
 * Parses a JWT from the `Authorization: Bearer <token>` header,
 * verifies the signature, and attaches the decoded payload (including the
 * `role` claim) to `req.user`. The `authorize` function can then be used
 * to gate endpoints on a minimum required role.
 *
 * Role hierarchy:  user < admin < superadmin
 */

import { type Request, type Response, type NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Shape of the data encoded in the JWT payload. */
export interface AuthPayload extends JwtPayload {
  sub: string;         // User ID (subject)
  role: "user" | "admin" | "superadmin";
  email?: string;
}

/** Ordered role hierarchy — higher index = higher privilege. */
const ROLE_HIERARCHY: readonly AuthPayload["role"][] = [
  "user",
  "admin",
  "superadmin",
] as const;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      "[auth] FATAL: JWT_SECRET environment variable is not set. " +
      "Authentication will reject every request.",
    );
  }
  return secret;
}

// ---------------------------------------------------------------------------
// authenticate — validates the JWT and populates req.user
// ---------------------------------------------------------------------------

/**
 * Express middleware that verifies the Bearer token on every protected route.
 *
 * - If the token is missing → 401
 * - If the token is invalid or expired → 401
 * - If the token is valid → populates `req.user` and calls `next()`
 */
export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      error: "UNAUTHORIZED",
      message: "Missing or malformed Authorization header. Expected: Bearer <token>",
    });
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    const secret = getSecret();
    const decoded = jwt.verify(token, secret) as AuthPayload;

    // Validate that the role is one we recognise
    if (!ROLE_HIERARCHY.includes(decoded.role)) {
      res.status(401).json({
        error: "UNAUTHORIZED",
        message: "Invalid role claim in token.",
      });
      return;
    }

    req.user = decoded;
    next();
  } catch (err: unknown) {
    const message =
      err instanceof jwt.TokenExpiredError
        ? "Token has expired."
        : err instanceof jwt.JsonWebTokenError
          ? "Token is invalid."
          : "Authentication failed.";

    res.status(401).json({
      error: "UNAUTHORIZED",
      message,
    });
  }
}

// ---------------------------------------------------------------------------
// authorize — RBAC gate factory
// ---------------------------------------------------------------------------

/**
 * Creates middleware that rejects requests whose `req.user.role` is below the
 * required `minimumRole`.
 *
 * @example
 *   // Only admin and superadmin may proceed
 *   app.delete("/api/users/:id", authenticate, authorize("admin"), handler);
 *
 * @param minimumRole - The lowest role allowed to access the route.
 */
export function authorize(minimumRole: AuthPayload["role"]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const payload = req.user as AuthPayload | undefined;

    if (!payload) {
      // authenticate should have been called first
      res.status(401).json({
        error: "UNAUTHORIZED",
        message: "Authentication required before authorization check.",
      });
      return;
    }

    const userLevel = ROLE_HIERARCHY.indexOf(payload.role);
    const requiredLevel = ROLE_HIERARCHY.indexOf(minimumRole);

    if (userLevel < requiredLevel) {
      res.status(403).json({
        error: "FORBIDDEN",
        message: `Insufficient privileges. Required role: ${minimumRole}.`,
      });
      return;
    }

    next();
  };
}

/**
 * Convenience higher-order middleware that combines `authenticate` and
 * `authorize` into a single call.
 *
 * @example
 *   app.get("/api/admin", rbac("admin"), handler);
 */
export function rbac(minimumRole: AuthPayload["role"]) {
  return [authenticate, authorize(minimumRole)];
}