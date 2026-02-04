const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");

router.get("/pending-users", adminController.getPendingUsers);
router.put("/approve/:id", adminController.approveUser);
router.delete("/reject/:id", adminController.rejectUser);

module.exports = router;
