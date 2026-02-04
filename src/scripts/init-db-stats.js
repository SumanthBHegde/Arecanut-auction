const db = require("../config/db.config");

async function initDB() {
  try {
    console.log("Initializing Database Schema...");

    // 0. Create Users table
    await db.query(`
            CREATE TABLE IF NOT EXISTS Users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('farmer', 'trader', 'admin') DEFAULT 'farmer',
                farmLocation VARCHAR(255),
                apmcLicense VARCHAR(255),
                isApproved BOOLEAN DEFAULT 0,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
    console.log("Checked/Created Users table.");

    // 0.5 Create Products table
    await db.query(`
            CREATE TABLE IF NOT EXISTS products (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                quality VARCHAR(50),
                base_price DECIMAL(10,2) NOT NULL,
                current_bid DECIMAL(10,2) DEFAULT 0,
                image_url TEXT,
                farmer_id INT,
                highest_bidder_id INT,
                status VARCHAR(20) DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (farmer_id) REFERENCES Users(id) ON DELETE CASCADE
            )
        `);
    console.log("Checked/Created products table.");

    // 1. Create Bids table
    await db.query(`
            CREATE TABLE IF NOT EXISTS bids (
                id INT AUTO_INCREMENT PRIMARY KEY,
                product_id INT NOT NULL,
                bidder_id INT NOT NULL,
                amount DECIMAL(10,2) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
    console.log("Checked/Created bids table.");

    // 2. Add highest_bidder_id to products if not exists
    // Converting to raw SQL is tricky for "IF COLUMN EXISTS", so we try-catch or use stored procedure.
    // Easiest is to try adding it and ignore "Duplicate column" error
    try {
      await db.query(`ALTER TABLE products ADD COLUMN highest_bidder_id INT`);
      console.log("Added highest_bidder_id column to products.");
    } catch (e) {
      if (e.code === "ER_DUP_FIELDNAME") {
        console.log("highest_bidder_id column already exists.");
      } else {
        console.error("Error adding column:", e.message);
      }
    }

    // 3. Add status column to products if not exists
    try {
      await db.query(
        `ALTER TABLE products ADD COLUMN status VARCHAR(20) DEFAULT 'active'`,
      );
      console.log("Added status column to products.");
    } catch (e) {
      if (e.code === "ER_DUP_FIELDNAME") {
        console.log("status column already exists.");
      } else {
        console.error("Error adding status column:", e.message);
      }
    }

    console.log("Database Initialization Complete.");
    process.exit(0);
  } catch (err) {
    console.error("Init Failed:", err);
    process.exit(1);
  }
}

initDB();
