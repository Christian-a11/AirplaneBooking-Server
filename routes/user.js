const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getUserDetails,
  updateUserDetails,
  getAllUsers,
  getUserById,
  updateUserStatus,
} = require("../controllers/user");

const { verify, verifyAdmin } = require("../auth");

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Logged-in user routes
router.get("/details", verify, getUserDetails);
router.patch("/details", verify, updateUserDetails);

// Admin routes
router.get("/all", verify, verifyAdmin, getAllUsers);
router.get("/:userId", verify, verifyAdmin, getUserById);
router.patch("/:userId/status", verify, verifyAdmin, updateUserStatus);

module.exports = router;
