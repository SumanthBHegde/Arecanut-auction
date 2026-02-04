const express = require("express");
const router = express.Router();
const statsController = require("../controllers/stats.controller");
const { verifyToken, verifyRole } = require("../middleware/auth.middleware");

router.get(
  "/farmer",
  verifyToken,
  verifyRole(["farmer"]),
  statsController.getFarmerStats,
);
router.get(
  "/trader",
  verifyToken,
  verifyRole(["trader"]),
  statsController.getTraderStats,
);
router.get(
  "/admin",
  verifyToken,
  verifyRole(["admin"]),
  statsController.getAdminStats,
);

module.exports = router;
