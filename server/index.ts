/**
 * UCA Universal App — Main Application Execution Entry Point
 *
 * Initialises Express routing, CORS, global error-handling middleware,
 * and a Socket.io WebSocket layer.
 *
 * Socket.io is explicitly configured with:
 *   - pingTimeout: 60000   → protects 1 GB Koyeb RAM from stale connections
 *   - pingInterval: 25000  → keeps heartbeats lean on memory-constrained hosts
 */

import express, { type Request, type Response, type NextFunction } from "express";
import { createServer } from "node:http";
import { Server as SocketIOServer } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import db from "./db.js";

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
// API Routes placeholder — mount feature routers here
// ---------------------------------------------------------------------------

// Example (once auth routes exist):
// import authRouter from "./routes/auth.js";
// app.use("/api/auth", authRouter);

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

async function shutdown(signal: string) {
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