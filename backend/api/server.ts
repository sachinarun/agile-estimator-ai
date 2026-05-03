/**
 * Sprint Oracle — Node.js API Gateway (Express + TypeScript)
 *
 * Run:
 *   cd backend/api
 *   npm install
 *   npm run dev   (uses tsx)
 *
 * Env:
 *   PORT=4000
 *   JWT_SECRET=change_me
 *   FLASK_URL=http://localhost:5001
 *   DATABASE_URL=postgres://user:pass@localhost:5432/sprintoracle
 */
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Pool } from "pg";

// ---------- Types ----------
interface JwtPayload { sub: number; username: string }
interface AuthedRequest extends Request { user?: JwtPayload }

interface EstimateRequestBody {
  title: string;
  description: string;
  developer_id: number;
}
interface PredictResponse {
  complexity: number;
  story_points: number;
  hours: number;
  confidence: number;
}

// ---------- Config ----------
const PORT        = Number(process.env.PORT ?? 4000);
const JWT_SECRET  = process.env.JWT_SECRET ?? "dev_secret_change_me";
const FLASK_URL   = process.env.FLASK_URL ?? "http://localhost:5001";
const DATABASE_URL = process.env.DATABASE_URL ?? "postgres://localhost/sprintoracle";

const pool = new Pool({ connectionString: DATABASE_URL });

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// ---------- Auth middleware ----------
function authRequired(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing token" });
  }
  try {
    req.user = jwt.verify(header.slice(7), JWT_SECRET) as JwtPayload;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

// ---------- Auth routes ----------
app.post("/api/auth/signup", async (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== "string" || typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ error: "username + password (>=6 chars) required" });
  }
  const hash = await bcrypt.hash(password, 10);
  try {
    const { rows } = await pool.query<{ id: number; username: string }>(
      "INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username",
      [username, hash],
    );
    const user = rows[0];
    const token = jwt.sign({ sub: user.id, username: user.username }, JWT_SECRET, { expiresIn: "12h" });
    res.json({ token, user });
  } catch (err: unknown) {
    res.status(409).json({ error: "Username already exists" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "username + password required" });
  }
  const { rows } = await pool.query<{ id: number; username: string; password_hash: string }>(
    "SELECT id, username, password_hash FROM users WHERE username = $1",
    [username],
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = jwt.sign({ sub: user.id, username: user.username }, JWT_SECRET, { expiresIn: "12h" });
  res.json({ token, user: { id: user.id, username: user.username } });
});

// ---------- Domain routes ----------
app.get("/api/developers", authRequired, async (_req, res) => {
  const { rows } = await pool.query(
    "SELECT id, name, seniority, current_workload_percentage, historical_avg_hours FROM developers ORDER BY name",
  );
  res.json(rows);
});

app.get("/api/tasks", authRequired, async (_req, res) => {
  const { rows } = await pool.query("SELECT * FROM tasks ORDER BY created_at DESC LIMIT 100");
  res.json(rows);
});

/**
 * POST /api/tasks/estimate
 * Fetches developer + history, calls Flask /predict, persists task, returns result.
 */
app.post("/api/tasks/estimate", authRequired, async (req: AuthedRequest, res: Response) => {
  const { title, description, developer_id } = req.body as EstimateRequestBody;
  if (!title || !description || !developer_id) {
    return res.status(400).json({ error: "title, description, developer_id required" });
  }

  const dev = (await pool.query<{
    id: number; current_workload_percentage: number; historical_avg_hours: number;
  }>(
    "SELECT id, current_workload_percentage, historical_avg_hours FROM developers WHERE id = $1",
    [developer_id],
  )).rows[0];

  if (!dev) return res.status(404).json({ error: "Developer not found" });

  let prediction: PredictResponse;
  try {
    const r = await fetch(`${FLASK_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text_description: description,
        historical_avg: Number(dev.historical_avg_hours),
        workload: Number(dev.current_workload_percentage) / 100,
      }),
    });
    if (!r.ok) throw new Error(`Flask responded ${r.status}`);
    prediction = (await r.json()) as PredictResponse;
  } catch (err) {
    console.error("predict failed", err);
    return res.status(502).json({ error: "Estimator service unavailable" });
  }

  const inserted = await pool.query(
    `INSERT INTO tasks (title, description, developer_id, initial_estimate, estimated_story_points, confidence_score)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [title, description, developer_id, prediction.hours, prediction.story_points, prediction.confidence],
  );

  res.json({ task: inserted.rows[0], prediction });
});

// ---------- Error handler ----------
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => console.log(`API listening on :${PORT}`));
