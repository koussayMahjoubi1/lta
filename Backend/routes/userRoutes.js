const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const authenticate = require("../middlewares/authMiddleware");
// Get all users (admin only)
router.get("/", userController.getAllUsers);

// Get current user profile
router.get("/profile", authenticate(), userController.getMe);

// Get a single user by ID
router.get("/:id", userController.getUser);

// Create a new user (admin only)
router.post("/", userController.createUser);

// Update a user by ID
router.put("/:id", authenticate, userController.updateUser);

// Delete a user by ID (admin only)
router.delete("/:id", userController.deleteUser);

// Block or Unblock a user (admin only)
router.patch(
  "/:id/block",
  authenticate("admin"),
  userController.toggleBlockUser
);

// Change user role (admin only)
router.patch("/:id/role", authenticate("admin"), userController.changeUserRole);

// Follow or Unfollow a user
router.patch("/:userId/follow", authenticate, userController.toggleFollowUser);

module.exports = router;
