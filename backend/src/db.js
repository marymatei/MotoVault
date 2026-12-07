import mysql from "mysql2/promise";

// The pool reuses connections instead of opening one for every request
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "motovault",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "motovault",
  charset: "utf8mb4",
  // the database keeps the time in UTC; the browser shows it in the local time
  timezone: "Z",
  waitForConnections: true,
  connectionLimit: 10,
});