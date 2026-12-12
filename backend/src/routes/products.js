import { Router } from "express";
import { pool } from "../db.js";
import { parseId, validateProduct } from "../validation.js";

const router = Router();

// Ownership rule: every query filters by req.user.id,
// that is by the id from the token, never by a user_id sent by the client.

// JOIN with categories, so the answer also contains the category name
const SELECT_PRODUCT = `
  SELECT p.id, p.name, p.available, p.tag, p.quantity, p.photo, p.category_id,
         c.nume AS category_name, p.created_at
  FROM products p
  LEFT JOIN categories c ON c.id = p.category_id
`;

// MariaDB returns BOOLEAN as 0 or 1
function mapProduct(row) {
  return { ...row, available: Boolean(row.available) };
}

async function getProduct(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_PRODUCT} WHERE p.id = ? AND p.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapProduct(rows[0]) : null;
}

// Checks :id and loads the product, or answers with 400 / 404
async function loadProduct(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Invalid id" });
    return null;
  }
  const product = await getProduct(id, req.user.id);
  if (!product) {
    res.status(404).json({ error: "The product does not exist" });
    return null;
  }
  return product;
}

// GET /products (available first, then the newest first)
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_PRODUCT} WHERE p.user_id = ? ORDER BY p.available DESC, p.created_at DESC, p.id DESC`,
    [req.user.id]
  );
  res.json(rows.map(mapProduct));
});

// GET /products/:id
router.get("/:id", async (req, res) => {
  const product = await loadProduct(req, res);
  if (product) res.json(product);
});

// POST /products
router.post("/", async (req, res) => {
  const { errors, data } = validateProduct(req.body ?? {});
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  // The question marks keep the data outside the SQL text: no SQL injection
  const [result] = await pool.query(
    `INSERT INTO products (user_id, category_id, name, available, tag, quantity, photo)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, data.category_id, data.name, data.available, data.tag, data.quantity, data.photo ?? null]
  );
  res.status(201).json(await getProduct(result.insertId, req.user.id));
});

// PATCH /products/:id (partial change)
router.patch("/:id", async (req, res) => {
  const product = await loadProduct(req, res);
  if (!product) return;
  const { errors, data } = validateProduct(req.body ?? {}, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join("; ") });
  }
  const columns = Object.keys(data); // only the fields accepted by validateProduct
  if (columns.length === 0) {
    return res.status(400).json({ error: "Nothing to update" });
  }
  const set = columns.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE products SET ${set} WHERE id = ? AND user_id = ?`,
    [...columns.map((col) => data[col]), product.id, req.user.id]
  );
  res.json(await getProduct(product.id, req.user.id));
});

// DELETE /products/:id
router.delete("/:id", async (req, res) => {
  const product = await loadProduct(req, res);
  if (!product) return;
  await pool.query("DELETE FROM products WHERE id = ? AND user_id = ?", [
    product.id,
    req.user.id,
  ]);
  res.status(204).end();
});

export default router;