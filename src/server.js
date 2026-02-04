require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const auctionRoutes = require("./routes/auction.routes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

app.use("/api", auctionRoutes);

// Fallback for SPA-like navigation in index.html (if needed) or just redirect
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
