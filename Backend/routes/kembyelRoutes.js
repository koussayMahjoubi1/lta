const express = require("express");
const router = express.Router();
const kembyelController = require("../controllers/kembyelController");

// Create a new Kembyel record
router.post("/", kembyelController.createKembyel);

// Get all Kembyel records (with optional query parameters for filtering)
router.get("/", kembyelController.getAllKembyel);

// Get a single Kembyel record by ID
router.get("/single/:id", kembyelController.getKembyelById);

// Update a Kembyel record by ID
router.put("/:id", kembyelController.updateKembyel);

// Delete a Kembyel record by ID
router.delete("/:id", kembyelController.deleteKembyel);

// Update the status of a specific payment in a Kembyel record
router.patch("/kembyel/:id/payment/:paymentIndex", kembyelController.updatePaymentStatus);

// Add new payment to existing Kembyel
router.post("/:id/payment", kembyelController.addPayment);

// Get statistics for all Kembyel records
router.get("/stats", kembyelController.getStats);

// Get Kembyel statistics by user ID
router.get("/stats/user/:userId", kembyelController.getKembyelStatsByUser);

// Get Kembyel records by user ID (FIXED: was calling getKembyelById)
router.get("/user/:userId", kembyelController.getKembyelByUserId);

// Get Kembyel records by customer ID (NEW)
router.get("/customer/:customerId", kembyelController.getKembyelByCustomerId);

// Get Kembyel records by type (physique or bank)
router.get("/type/:type", kembyelController.getKembyelByType);

// Search Kembyel records by customer info (NEW)
router.get("/search", kembyelController.searchKembyel);

module.exports = router;