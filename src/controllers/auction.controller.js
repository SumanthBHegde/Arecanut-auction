const db = require("../config/db.config");

exports.getAllProducts = async (req, res) => {
  try {
    const [rows] = await db.query(`
        SELECT id, variety, variety as name, qualityGrade, qualityGrade as quality, qualityGrade as quality_grade,
        basePrice as base_price, quantity, location, endTime, endTime as end_time,
        currentHighestBid as current_bid, image as image_url, status, farmerId as farmer_id 
        FROM Auctions WHERE status = 'active' ORDER BY id DESC`);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getAuctionById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(
      `
            SELECT id, variety, variety as name, qualityGrade, qualityGrade as quality, qualityGrade as quality_grade,
            basePrice as base_price, quantity, location, endTime, endTime as end_time,
            currentHighestBid as current_bid, image as image_url, status, farmerId as farmer_id 
            FROM Auctions WHERE id = ?`,
      [id],
    );
    if (rows.length === 0)
      return res.status(404).json({ message: "Product not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.placeBid = async (req, res) => {
  const { productId, bidAmount } = req.body;
  const bidderId = req.user.id;
  try {
    const [products] = await db.query(
      "SELECT currentHighestBid, basePrice FROM Auctions WHERE id = ?",
      [productId],
    );
    if (products.length === 0)
      return res.status(404).json({ error: "Product not found" });

    const currentHighest = Math.max(
      Number(products[0].currentHighestBid),
      Number(products[0].basePrice),
    );
    if (Number(bidAmount) <= currentHighest)
      return res
        .status(400)
        .json({ error: "Bid must be higher than current price" });

    // Update Auctions and insert (existing) Bids table
    await db.query(
      "UPDATE Auctions SET currentHighestBid = ?, status = 'active', updatedAt = NOW() WHERE id = ?",
      [bidAmount, productId],
    );
    // Stats efficiency
    await db.query(
      "INSERT INTO Bids (auctionId, traderId, amount, time, createdAt, updatedAt) VALUES (?, ?, ?, NOW(), NOW(), NOW())",
      [productId, bidderId, bidAmount],
    );

    res.json({ message: "Bid placed successfully!", newPrice: bidAmount });
  } catch (err) {
    console.error("Error placing bid:", err);
    res.status(500).json({ error: err.message });
  }
};
