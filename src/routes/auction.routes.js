const express = require("express");
const router = express.Router();
const auctionController = require("../controllers/auction.controller");

router.get("/products", auctionController.getAllProducts);
router.post("/bid", auctionController.placeBid);

module.exports = router;
