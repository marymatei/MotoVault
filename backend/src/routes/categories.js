import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// GET /categories (the shared list, used by the select in the form)
router.get("/", async (req, res) => {
  const [rows] = await pool.query("SELECT id, nume FROM categories ORDER BY nume");
  res.json(rows);
});

export default router;