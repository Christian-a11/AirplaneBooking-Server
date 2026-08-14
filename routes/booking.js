const express = require("express");
const router = express.Router();

const {
  createBooking,
  getMyBookings,
  getSpecificBooking,
  cancelBooking,
  getAllBookings,
  updateBookingStatus,
} = require("../controllers/booking");

const { verify, verifyAdmin } = require("../auth");

router.post("/create", verify, createBooking);
router.get("/my-bookings", verify, getMyBookings);
router.get("/specific/:bookingId", verify, getSpecificBooking);
router.patch("/cancel/:bookingId", verify, cancelBooking);

router.get("/all", verify, verifyAdmin, getAllBookings);
router.patch("/status/:bookingId", verify, verifyAdmin, updateBookingStatus);

module.exports = router;
