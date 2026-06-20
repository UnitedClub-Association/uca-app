/**
 * UCA Universal App — Main Application Execution Core
 *
 * Bootstraps the Express HTTP server with Socket.io WebSocket support,
 * CORS, body parsing, request logging, global error handling, and a
 * placeholder for auth routes.
 *
 * Socket.io is configured with memory-conscious timeouts to safeguard
 * the 1 GB RAM limit on Koyeb deployments:
 *   - pingTimeout: 60000   → disconnect stale clients after 60 s of silence
 *   - pingInterval: 25000  → low-overhead heartbeat every 25 s
 */

import express, { type Request, type Response, type NextFunction } from "express";
import { createServer } from "node:http";
import { Server as SocketIOServer } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import db from "./db.js";
import { authenticate } from "./middleware/auth.js";
import { apiRateLimiter, rateLimiter } from "./middleware/rateLimiter.js";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

dotenv.config();

const PORT = Number(process.env.PORT) || 4_001;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

// ---------------------------------------------------------------------------
// Express application
// ---------------------------------------------------------------------------

const app = express();
const httpServer = createServer(app);

// ---------------------------------------------------------------------------
// Socket.io — lean config for Koyeb's 1 GB RAM limit
// ---------------------------------------------------------------------------

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  },
  pingTimeout: 60_000,       // disconnect stale clients after 60 s of silence
  pingInterval: 25_000,      // heartbeat every 25 s (low overhead)
  transports: ["websocket", "polling"], // WebSocket preferred; polling fallback
});

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

// --- Secure CORS ------------------------------------------------------------
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

// --- Body parsing -----------------------------------------------------------
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// --- Rate limiting — protects 1 GB Koyeb RAM from abusive traffic -----------
app.use(apiRateLimiter);

// --- Request logging (lightweight) ------------------------------------------
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// ---------------------------------------------------------------------------
// Health-check route
// ---------------------------------------------------------------------------

app.get("/api/health", async (_req: Request, res: Response) => {
  const healthy = await db.ping();
  res.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "degraded",
    database: healthy ? "connected" : "unreachable",
    uptime: process.uptime(),
  });
});

// ---------------------------------------------------------------------------
// Auth routing — registration & login (stricter rate limiter for auth)
// ---------------------------------------------------------------------------

import authRouter from "./routes/auth.js";
app.use("/api/auth", rateLimiter({ windowMs: 60_000, max: 5, message: "Too many authentication requests." }), authRouter);

// Social feed routing — posts, likes, and chat
// ---------------------------------------------------------------------------

import postsRouter from "./routes/posts.js";
import likesRouter from "./routes/likes.js";
import chatRouter from "./routes/chat.js";

app.use("/api/posts", postsRouter);
app.use("/api/likes", likesRouter);
app.use("/api/chat", chatRouter);

// Events routing — club event management, RSVPs, and Hotness Score queries
// ---------------------------------------------------------------------------

import eventsRouter from "./routes/events.js";
app.use("/api/events", eventsRouter);

// Admin routing — flagged content, report queue, club approvals, user restrictions
// ---------------------------------------------------------------------------

import adminRouter from "./routes/admin.js";
app.use("/api/admin", adminRouter);

// Protected endpoints to verify the RBAC middleware works
// ---------------------------------------------------------------------------

import { rbac } from "./middleware/auth.js";

app.get("/api/auth/me", authenticate, (req: Request, res: Response) => {
  res.json({ user: req.user });
});

app.get(
  "/api/admin/dashboard",
  rbac("admin"),
  (_req: Request, res: Response) => {
    res.json({
      message: "Welcome to the admin dashboard.",
      timestamp: new Date().toISOString(),
    });
  },
);

// ---------------------------------------------------------------------------
// Global error-handling middleware
// ---------------------------------------------------------------------------

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(`[ERROR] ${err.name}: ${err.message}`);
  if (process.env.NODE_ENV !== "production") {
    console.error(err.stack);
  }

  res.status(500).json({
    error: "INTERNAL_SERVER_ERROR",
    message:
      process.env.NODE_ENV === "production"
        ? "An unexpected error occurred."
        : err.message,
  });
});

// ---------------------------------------------------------------------------
// Socket.io connection handler
// ---------------------------------------------------------------------------

io.on("connection", (socket) => {
  console.log(`[Socket.io] Client connected → ${socket.id}`);

  socket.on("disconnect", (reason) => {
    console.log(`[Socket.io] Client disconnected → ${socket.id} (${reason})`);
  });

  socket.on("error", (err: Error) => {
    console.error(`[Socket.io] Error on ${socket.id}: ${err.message}`);
  });
});

// ---------------------------------------------------------------------------
// Graceful shutdown
// ---------------------------------------------------------------------------

async function shutdown(signal: string): Promise<void> {
  console.log(`\n[Server] Received ${signal} — shutting down gracefully…`);
  io.close();
  httpServer.close();
  await db.close();
  process.exit(0);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

httpServer.listen(PORT, () => {
  console.log(`🚀 UCA Universal App API server running on port ${PORT}`);
  console.log(`   CORS origin: ${CLIENT_ORIGIN}`);
  console.log(`   Environment: ${process.env.NODE_ENV ?? "development"}`);
});

export { app, httpServer, io };