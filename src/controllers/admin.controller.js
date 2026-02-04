const db = require("../config/db.config");

exports.getPendingUsers = async (req, res) => {
  try {
    const [users] = await db.query(
      "SELECT id, name, email, role, farmLocation, apmcLicense FROM Users WHERE isApproved = 0",
    );
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.approveUser = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query("UPDATE Users SET isApproved = 1 WHERE id = ?", [id]);
    res.json({ message: "User approved successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.rejectUser = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query("DELETE FROM Users WHERE id = ?", [id]);
    res.json({ message: "User rejected and removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.terminateAuction = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE Auctions SET status = "terminated" WHERE id = ?', [
      id,
    ]);
    res.json({ message: "Auction terminated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to terminate auction." });
  }
};
