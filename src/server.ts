import app from "./app";
import config, { pool } from "./config/db";
import { initDB } from "./db";

const main = async () => {
  try {
    await initDB();

    await pool.query("SELECT 1");

    console.log("Database connection successful!");

    app.listen(config.port, () => {
      console.log(`EventHive API is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

main();