const express = require("express");
const router = express.Router();

const {
  createPayment,
  getPaymentByBooking,
  getPaymentById,
  updatePaymentStatus,
} = require("../controllers/payment");

const { verify, verifyAdmin } = require("../auth");

// User routes
router.post("/create", verify, createPayment);
router.get("/booking/:bookingId", verify, getPaymentByBooking);
router.get("/:paymentId", verify, getPaymentById);

// Admin route
router.patch("/:paymentId/status", verify, verifyAdmin, updatePaymentStatus);

module.exports = router;
