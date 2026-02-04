const express = require("express");
const router = express.Router();
const auctionController = require("../controllers/auction.controller");
const { verifyToken, verifyRole } = require("../middleware/auth.middleware");

router.get("/products", auctionController.getAllProducts);
router.get("/products/:id", auctionController.getAuctionById);
router.post(
  "/bid",
  verifyToken,
  verifyRole(["trader"]),
  auctionController.placeBid,
);

module.exports = router;
