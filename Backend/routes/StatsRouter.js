const express = require("express")
const router = express.Router()
const {
  getStatsByUser,
  getStatsByUserCity,
  getAllStats,
  getDependencesByUserAndStatus,
  getDependencesByCityAndStatus,
  getAllDependencesByStatus,
  testStats,
} = require("../controllers/statsController")

// Test endpoint
router.get("/test", testStats)

// User-specific stats
router.get("/user/:userId", getStatsByUser)

// City-specific stats
router.get("/city/:city", getStatsByUserCity)

// Overall stats
router.get("/all", getAllStats)

// Dependences endpoints
router.get("/dependences/user/:userId", getDependencesByUserAndStatus)
router.get("/dependences/city/:city", getDependencesByCityAndStatus)
router.get("/dependences/all", getAllDependencesByStatus)

module.exports = router
