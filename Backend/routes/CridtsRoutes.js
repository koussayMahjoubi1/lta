const express = require("express");
const router = express.Router();
const creditController = require("../controllers/creditController");

// Create a new credit record
router.post("/", creditController.createCredit);

// Get all credit records for a specific user
router.get("/user/:userId", creditController.getCreditsByUser);

router.get("/user/", creditController.getCredits);

// Get a single credit record by ID
router.get("/:id", creditController.getCreditById);

// Update a credit record
router.put("/:id", creditController.updateCredit);

// Delete a credit record
router.delete("/:id", creditController.deleteCredit);

module.exports = router;