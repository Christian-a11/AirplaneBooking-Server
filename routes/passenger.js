const express = require("express");
const router = express.Router();

const {
  addPassenger,
  getBookingPassengers,
  getSpecificPassenger,
  updatePassenger,
  deletePassenger,
} = require("../controllers/passenger");

const { verify } = require("../auth");

// Passenger routes
router.post("/add", verify, addPassenger);
router.get("/booking/:bookingId", verify, getBookingPassengers);
router.get("/:passengerId", verify, getSpecificPassenger);
router.patch("/:passengerId", verify, updatePassenger);
router.delete("/:passengerId", verify, deletePassenger);

module.exports = router;
