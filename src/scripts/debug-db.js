const db = require("../config/db.config");

async function checkTables() {
  try {
    console.log("Checking tables in database...");
    const [rows] = await db.query("SHOW TABLES");
    console.log("Tables:", rows);

    // Describe Users/users
    try {
      const [usersDesc] = await db.query("DESCRIBE Users");
      console.log(
        "Users schema:",
        usersDesc.map((c) => c.Field),
      );
    } catch (e) {
      console.log("Users table not found (case sensitive?)");
    }

    try {
      const [productsDesc] = await db.query("DESCRIBE products");
      console.log(
        "products schema:",
        productsDesc.map((c) => c.Field),
      );
    } catch (e) {
      console.log("products table not found");
    }

    try {
      const [auctionsDesc] = await db.query("DESCRIBE Auctions");
      console.log(
        "Auctions schema:",
        auctionsDesc.map((c) => c.Field),
      );
    } catch (e) {
      console.log("Auctions table not found");
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkTables();
