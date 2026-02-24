const  User  = require("../models/User");
const crud = require("../utils/crud");

// Get all users
exports.getAllUsers = crud.getAll(User, { select: "-password -__v" });

// Get a single user by ID
exports.getUser = crud.getOne(User, { select: "-password -__v" });

// Create a new user (e.g., for admin functionality or during registration)
exports.createUser = crud.createOne(User);

// Update a user by ID (e.g., profile update)
exports.updateUser = crud.updateOne(User);

// Delete a user by ID (e.g., for admin functionality)
exports.deleteUser = crud.deleteOne(User);

// Block or Unblock a user (for admin functionality)
exports.toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return sendErrorResponse(res, "User not found", 404);
    }

    user.isBlocked = !user.isBlocked; // Toggle blocked status
    await user.save();

    sendSuccessResponse(res, {
      message: `User ${user.isBlocked ? "blocked" : "unblocked"} successfully`,
      user,
    });
  } catch (error) {
    sendErrorResponse(res, "Error toggling user block status", 400, {
      error: error.message,
    });
  }
};

// Change user role (for admin functionality)
exports.changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return sendErrorResponse(res, "User not found", 404);
    }

    user.role = role;
    await user.save();

    sendSuccessResponse(res, {
      message: "User role updated successfully",
      user,
    });
  } catch (error) {
    sendErrorResponse(res, "Error updating user role", 400, {
      error: error.message,
    });
  }
};

// Follow or Unfollow a user
exports.toggleFollowUser = async (req, res) => {
  const { userId } = req.params; // ID of the user to follow/unfollow
  const currentUserId = req.user._id; // ID of the authenticated user

  // Prevent self-follow
  if (userId === currentUserId.toString()) {
    return sendErrorResponse(res, "You cannot follow/unfollow yourself", 400);
  }

  try {
    const userToToggle = await User.findById(userId);
    if (!userToToggle) {
      return sendErrorResponse(res, "User not found", 404);
    }

    // Check if already following
    const isFollowing = userToToggle.followers.includes(currentUserId);

    // Perform updates
    await Promise.all([
      User.updateOne(
        { _id: currentUserId },
        isFollowing
          ? { $pull: { following: userId } }
          : { $addToSet: { following: userId } }
      ),
      User.updateOne(
        { _id: userId },
        isFollowing
          ? { $pull: { followers: currentUserId } }
          : { $addToSet: { followers: currentUserId } }
      ),
    ]);

    sendSuccessResponse(res, {
      message: isFollowing
        ? "You have unfollowed this user"
        : "You are now following this user",
      user: userToToggle,
    });
  } catch (error) {
    sendErrorResponse(res, "Error toggling follow status", 500, {
      error: error.message,
    });
  }
};

// Get current user profile
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -__v');
    if (!user) {
        return sendErrorResponse(res, 'User not found', 404);
    }
    // sendSuccessResponse expects (res, data, statusCode) or (res, data)
    sendSuccessResponse(res, user);
  } catch (error) {
    sendErrorResponse(res, 'Error fetching profile', 500, {
      error: error.message,
    });
  }
};
