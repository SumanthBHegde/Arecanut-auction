const db = require("../config/db.config");

exports.createAuction = async (req, res) => {
  try {
    const { name, quality, basePrice, quantity } = req.body;
    // In a real app, we get userId from the verified token (req.user.id)
    // For now, we'll assume it's passed or handled by the auth middleware

    // Use default image for now since Cloudinary isn't set up in vanilla yet
    const imageUrl = "https://via.placeholder.com/300x200?text=Fresh+Arecanut";

    await db.query(
      `
            INSERT INTO products (name, quality, base_price, current_bid, image_url, created_at)
            VALUES (?, ?, ?, ?, ?, NOW())
        `,
      [name, quality, basePrice, basePrice, imageUrl],
    ); // current_bid starts at basePrice

    res.status(201).json({ message: "Auction created successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error creating auction", error: err.message });
  }
};

exports.getMyAuctions = async (req, res) => {
  // In real implementation: WHERE farmer_id = req.user.id
  try {
    const [rows] = await db.query(
      "SELECT * FROM products ORDER BY created_at DESC",
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
