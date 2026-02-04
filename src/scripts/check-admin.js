const db = require("../config/db.config");
const bcrypt = require("bcryptjs");

async function checkAdmin() {
  try {
    const [rows] = await db.query(
      "SELECT id, email FROM Users WHERE role = 'admin'",
    );
    if (rows.length > 0) {
      console.log("Existing admins:", rows);
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash("admin123", salt);
      await db.query("UPDATE Users SET password = ? WHERE id = ?", [
        hash,
        rows[0].id,
      ]);
      console.log("Password reset to: admin123");
    } else {
      console.log("No admin found. Creating one...");
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash("admin123", salt);
      await db.query(
        `INSERT INTO Users (name, email, password, role, isApproved, createdAt, updatedAt) 
                            VALUES ('Admin', 'admin@arecanut.com', ?, 'admin', 1, NOW(), NOW())`,
        [hash],
      );
      console.log("Created admin: admin@arecanut.com / admin123");
    }
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
}
checkAdmin();
