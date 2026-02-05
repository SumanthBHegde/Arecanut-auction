const db = require("../config/db.config");

exports.createAuction = async (req, res) => {
  try {
    const {
      variety,
      quality,
      qualityGrade,
      basePrice,
      quantity,
      location,
      endTime,
      image,
    } = req.body;
    const farmerId = req.user.id;

    // Use provided image or default
    const imageUrl =
      image || "https://via.placeholder.com/300x200?text=Fresh+Arecanut";

    // Accept both 'quality' and 'qualityGrade' for backwards compatibility
    const grade = qualityGrade || quality;

    // If endTime is provided, use it; otherwise calculate it
    const auctionEndTime = endTime
      ? new Date(endTime)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    console.log("Creating auction with endTime:", auctionEndTime);
    console.log("Current time:", new Date());

    // Mapped to existing Auctions table
    await db.query(
      `
            INSERT INTO Auctions (variety, qualityGrade, basePrice, quantity, currentHighestBid, image, farmerId, location, endTime, status, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', NOW(), NOW())
        `,
      [
        variety,
        grade,
        basePrice,
        quantity,
        basePrice,
        imageUrl,
        farmerId,
        location || "Karnataka",
        auctionEndTime,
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
      "SELECT id, variety as name, variety, qualityGrade as quality, qualityGrade, basePrice as base_price, quantity, location, endTime, currentHighestBid as current_bid, image as image_url, status FROM Auctions WHERE farmerId = ? ORDER BY createdAt DESC",
      [farmerId],
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
