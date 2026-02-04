const db = require("../config/db.config");

exports.getAllProducts = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM products ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.placeBid = async (req, res) => {
  const { productId, bidAmount } = req.body;
  try {
    // Find product first
    const [products] = await db.query(
      "SELECT current_bid, base_price FROM products WHERE id = ?",
      [productId],
    );

    if (products.length === 0)
      return res.status(404).json({ error: "Product not found" });

    const product = products[0];
    // Handle numeric conversion just in case
    const currentHighest = Math.max(
      Number(product.current_bid) || 0,
      Number(product.base_price) || 0,
    );

    if (Number(bidAmount) <= currentHighest) {
      return res
        .status(400)
        .json({ error: "Bid must be higher than current price" });
    }

    // Update bid
    await db.query("UPDATE products SET current_bid = ? WHERE id = ?", [
      bidAmount,
      productId,
    ]);
    res.json({ message: "Bid placed successfully!", newPrice: bidAmount });
  } catch (err) {
    console.error("Error placing bid:", err);
    res.status(500).json({ error: err.message });
  }
};
