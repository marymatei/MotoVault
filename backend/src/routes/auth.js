import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAROLA_MIN = 8;
const BCRYPT_COST = 10;

function creeazaToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "2h" }
  );
}

// The password hash never goes to the client
function userPublic(user) {
  return { id: user.id, nume: user.nume, email: user.email };
}

// POST /auth/register
router.post("/register", async (req, res) => {
  const nume = String(req.body?.nume ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const parola = String(req.body?.parola ?? "");

  if (!nume) return res.status(400).json({ error: "The name is required" });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Invalid email" });
  if (parola.length < PAROLA_MIN) {
    return res
      .status(400)
      .json({ error: `The password must have at least ${PAROLA_MIN} characters` });
  }

  const parolaHash = await bcrypt.hash(parola, BCRYPT_COST);
  try {
    const [result] = await pool.query(
      "INSERT INTO users (nume, email, parola_hash) VALUES (?, ?, ?)",
      [nume, email, parolaHash]
    );
    const user = { id: result.insertId, nume, email };
    res.status(201).json({ token: creeazaToken(user), user: userPublic(user) });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "An account with this email already exists" });
    }
    throw err;
  }
});

// POST /auth/login
router.post("/login", async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const parola = String(req.body?.parola ?? "");

  const [rows] = await pool.query(
    "SELECT id, nume, email, parola_hash FROM users WHERE email = ?",
    [email]
  );
  const user = rows[0];

  // The same message for an unknown email and for a wrong password
  const ok = user ? await bcrypt.compare(parola, user.parola_hash) : false;
  if (!ok) {
    return res.status(401).json({ error: "Wrong email or password" });
  }

  res.json({ token: creeazaToken(user), user: userPublic(user) });
});

// GET /auth/me (checks the token and returns the current user)
router.get("/me", requireAuth, async (req, res) => {
  const [rows] = await pool.query(
    "SELECT id, nume, email FROM users WHERE id = ?",
    [req.user.id]
  );
  if (rows.length === 0) {
    return res.status(401).json({ error: "The user no longer exists" });
  }
  res.json(rows[0]);
});

export default router;