const db = require("../config/db.config");

async function checkBids() {
  try {
    const [desc] = await db.query("DESCRIBE Bids");
    console.log(
      "Bids schema:",
      desc.map((c) => c.Field),
    );
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
checkBids();
