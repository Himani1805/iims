import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import { connectDB } from "./config/db.js";
import { apiLimiter } from "./middleware/rateLimit.js";
import authRoutes from "./routes/authRoutes.js";
import auditRoutes from "./routes/auditRoutes.js";
import masterDataRoutes from "./routes/masterDataRoutes.js";
import recordRoutes from "./routes/recordRoutes.js";
import roleRoutes from "./routes/roleRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import { ensureDefaultRoles } from "./services/rbac.js";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5050;

app.set("trust proxy", 1);

const allowedOrigins = [
  "http://127.0.0.1:5173",
  "http://localhost:5173",
  "https://iims-five.vercel.app",
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
];

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use("/api", apiLimiter);

app.get("/", (_req, res) => {
  res.json({ ok: true, service: "HS Academic Portal API" });
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "HS Academic Portal API", uptime: process.uptime() });
});

app.use("/api/auth", authRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/master-data", masterDataRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/audit-logs", auditRoutes);
app.use("/api/settings", settingsRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

async function start() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing. Set it in Render Environment / backend/.env");
  }
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing. Set it in Render Environment / backend/.env");
  }

  await connectDB(process.env.MONGO_URI);
  await ensureDefaultRoles();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`API running on 0.0.0.0:${PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
