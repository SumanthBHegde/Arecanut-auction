const db = require("../config/db.config");

exports.createAuction = async (req, res) => {
  try {
    const { name, quality, basePrice, quantity, location } = req.body;
    const farmerId = req.user.id;

    // Use default image
    const imageUrl = "https://via.placeholder.com/300x200?text=Fresh+Arecanut";

    // Mapped to existing Auctions table
    await db.query(
      `
            INSERT INTO Auctions (variety, qualityGrade, basePrice, quantity, currentHighestBid, image, farmerId, location, endTime, status, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY), 'active', NOW(), NOW())
        `,
      [
        name,
        quality,
        basePrice,
        quantity,
        basePrice,
        imageUrl,
        farmerId,
        location || "Karnataka",
      ],
    );

    res.status(201).json({ message: "Auction created successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error creating auction", error: err.message });
  }
};

exports.getMyAuctions = async (req, res) => {
  try {
    const farmerId = req.user.id;
    // Map output to expected frontend format using aliases
    const [rows] = await db.query(
      "SELECT id, variety as name, qualityGrade as quality, basePrice as base_price, currentHighestBid as current_bid, image as image_url, status FROM Auctions WHERE farmerId = ? ORDER BY createdAt DESC",
      [farmerId],
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
