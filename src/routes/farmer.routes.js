const express = require("express");
const router = express.Router();
const farmerController = require("../controllers/farmer.controller");

// In a real app, add middleware: router.use(verifyToken, verifyRole('farmer'));
router.post("/create-auction", farmerController.createAuction);
router.get("/my-auctions", farmerController.getMyAuctions);

module.exports = router;
