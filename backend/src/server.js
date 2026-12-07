import "dotenv/config"; // loads .env into process.env
import app from "./app.js";
import { pool } from "./db.js";

const PORT = Number(process.env.PORT) || 3001;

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