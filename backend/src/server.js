import "dotenv/config";
import app from "./app.js";
import { pool } from "./db.js";

const port = Number(process.env.PORT) || 5000;

try {
  await pool.query("SELECT 1");
  app.listen(port, () => {
    console.log(`SHA lagoon API listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error("Could not connect to PostgreSQL. Check DATABASE_URL and start the database.", error.message);
  process.exitCode = 1;
}
