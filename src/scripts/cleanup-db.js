const db = require("../config/db.config");

async function cleanupDB() {
  try {
    console.log("Cleaning up duplicate tables...");

    await db.query("DROP TABLE IF EXISTS products");
    console.log("Dropped table: products");

    await db.query("DROP TABLE IF EXISTS bids");
    console.log("Dropped table: bids");

    console.log("Cleanup complete.");
    process.exit(0);
  } catch (err) {
    console.error("Cleanup failed:", err);
    process.exit(1);
  }
}

cleanupDB();
