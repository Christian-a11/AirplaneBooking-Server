const express = require("express");
const router = express.Router();

const {
  getAllFlights,
  getPopularFlights,
  searchFlights,
  getSpecificFlight,
  addFlight,
  updateFlight,
  deleteFlight,
} = require("../controllers/flight");

const { verify, verifyAdmin } = require("../auth");

// Public routes
router.get("/all", getAllFlights);
router.get("/popular", getPopularFlights);
router.get("/search", searchFlights);
router.get("/specific/:flightId", getSpecificFlight);

// Admin routes
router.post("/addFlight", verify, verifyAdmin, addFlight);
router.patch("/:flightId", verify, verifyAdmin, updateFlight);
router.delete("/:flightId", verify, verifyAdmin, deleteFlight);

module.exports = router;
