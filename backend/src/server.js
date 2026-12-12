import "dotenv/config"; // loads .env into process.env
import app from "./app.js";
import { pool } from "./db.js";

const PORT = Number(process.env.PORT) || 3001;

// Without a secret, tokens could be forged: the server refuses to start
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET is missing or too short (at least 32 characters).");
  process.exit(1);
}

// Checks the connection to the database before accepting requests
try {
  await pool.query("SELECT 1");
  console.log("Connected to MariaDB");
} catch (err) {
  console.error("Cannot connect to the database:", err.message);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});