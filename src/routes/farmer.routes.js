const express = require("express");
const router = express.Router();
const farmerController = require("../controllers/farmer.controller");
const { verifyToken, verifyRole } = require("../middleware/auth.middleware");

router.post(
  "/create-auction",
  verifyToken,
  verifyRole(["farmer"]),
  farmerController.createAuction,
);
router.get(
  "/my-auctions",
  verifyToken,
  verifyRole(["farmer"]),
  farmerController.getMyAuctions,
);

module.exports = router;
