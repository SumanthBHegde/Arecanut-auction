const db = require("../config/db.config");

exports.getFarmerStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const [totalRows] = await db.query(
      "SELECT COUNT(*) as count FROM Auctions WHERE farmerId = ?",
      [userId],
    );
    const [activeRows] = await db.query(
      "SELECT COUNT(*) as count FROM Auctions WHERE farmerId = ? AND status = 'active'",
      [userId],
    );
    const [soldRows] = await db.query(
      "SELECT COUNT(*) as count FROM Auctions WHERE farmerId = ? AND status != 'active'",
      [userId],
    );
    const [revenueRows] = await db.query(
      "SELECT SUM(currentHighestBid) as total FROM Auctions WHERE farmerId = ? AND status != 'active'",
      [userId],
    );

    res.json({
      total: totalRows[0].count,
      active: activeRows[0].count,
      completed: soldRows[0].count,
      revenue: revenueRows[0].total || 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Stats error" });
  }
};

exports.getTraderStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const [bidsRows] = await db.query(
      "SELECT COUNT(*) as count FROM Bids WHERE traderId = ?",
      [userId],
    );

    // Since Auctions table doesn't have highestBidderId, we must find leading auctions by joining Bids
    const [leadingRows] = await db.query(
      `
            SELECT COUNT(DISTINCT a.id) as count 
            FROM Auctions a 
            JOIN Bids b ON a.id = b.auctionId 
            WHERE b.traderId = ? AND a.status = 'active' 
            AND b.amount = a.currentHighestBid
        `,
      [userId],
    );

    const [wonRows] = await db.query(
      `
            SELECT COUNT(DISTINCT a.id) as count 
            FROM Auctions a 
            JOIN Bids b ON a.id = b.auctionId 
            WHERE b.traderId = ? AND a.status != 'active' 
            AND b.amount = a.currentHighestBid
        `,
      [userId],
    );

    const [spentRows] = await db.query(
      `
            SELECT SUM(b.amount) as total 
            FROM Auctions a 
            JOIN Bids b ON a.id = b.auctionId 
            WHERE b.traderId = ? AND a.status != 'active' 
            AND b.amount = a.currentHighestBid
        `,
      [userId],
    );

    res.json({
      bidsPlaced: bidsRows[0].count,
      leading: leadingRows[0].count,
      won: wonRows[0].count,
      spent: spentRows[0].total || 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Stats error" });
  }
};

exports.getAdminStats = async (req, res) => {
  try {
    const [userRows] = await db.query(
      "SELECT COUNT(*) as count FROM Users WHERE isApproved = 1",
    );
    const [pendingRows] = await db.query(
      "SELECT COUNT(*) as count FROM Users WHERE isApproved = 0",
    );
    const [auctionRows] = await db.query(
      "SELECT COUNT(*) as count FROM Auctions",
    );
    const [volumeRows] = await db.query(
      "SELECT SUM(currentHighestBid) as total FROM Auctions WHERE status != 'active'",
    );

    res.json({
      activeUsers: userRows[0].count,
      pendingUsers: pendingRows[0].count,
      totalAuctions: auctionRows[0].count,
      tradeVolume: volumeRows[0].total || 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Stats error" });
  }
};
