const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const { verifyToken, verifyRole } = require("../middleware/auth.middleware");

// Protect all admin routes
router.use(verifyToken, verifyRole(["admin"]));

router.get("/pending-users", adminController.getPendingUsers);
router.put("/approve/:id", adminController.approveUser);
router.delete("/reject/:id", adminController.rejectUser);
router.put("/terminate/:id", adminController.terminateAuction);

module.exports = router;
