const mysql = require("mysql2");
require("dotenv").config();

// Parse the connection URI or use individual params
const connectionUri = process.env.AIVEN_SERVICE_URI;

let pool;

if (connectionUri) {
  // Aiven requires SSL, which is implied in the URI query param usually,
  // but mysql2 handles connection strings well.
  // We add ssl: { rejectUnauthorized: false } for some cloud providers just in case,
  // though for Aiven strictly it depends on the CA. For simplicity in this migration:
  pool = mysql.createPool({
    uri: connectionUri,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    ssl: {
      rejectUnauthorized: false,
    },
  });
} else {
  // Fallback if URI is missing (though user requirements say use it)
  pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "arecanut_auction_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
}

module.exports = pool.promise();
