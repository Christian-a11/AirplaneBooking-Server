const Flight = require("../models/Flight");

// GET ALL FLIGHTS
module.exports.getAllFlights = async (req, res) => {
  try {
    const flights = await Flight.find().sort({
      departureDateTime: 1,
    });

    return res.status(200).send(flights);
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// GET POPULAR FLIGHTS (MOST BOOKED)
module.exports.getPopularFlights = async (req, res) => {
  try {
    const Booking = require("../models/Booking");
    const popular = await Booking.aggregate([
      { $match: { bookingStatus: { $ne: "cancelled" } } },
      {
        $group: {
          _id: "$flightId",
          totalBookings: { $sum: 1 },
          totalPassengers: { $sum: "$passengerCount" },
        },
      },
      { $sort: { totalBookings: -1, totalPassengers: -1 } },
      { $limit: 3 },
    ]);

    const flightIds = popular.map((p) => p._id);
    let flights = await Flight.find({
      _id: { $in: flightIds },
      status: { $in: ["scheduled", "boarding"] },
      availableSeats: { $gt: 0 },
    });

    flights = popular
      .map((p) => {
        const f = flights.find((fl) => fl._id.toString() === p._id.toString());
        return f ? { ...f.toObject(), totalBookings: p.totalBookings } : null;
      })
      .filter(Boolean);

    if (flights.length < 3) {
      const existingIds = flights.map((f) => f._id);
      const remainingFlights = await Flight.find({
        _id: { $nin: existingIds },
        status: { $in: ["scheduled", "boarding"] },
        availableSeats: { $gt: 0 },
      }).limit(3 - flights.length);

      flights = [
        ...flights,
        ...remainingFlights.map((f) => ({ ...f.toObject(), totalBookings: 0 })),
      ];
    }

    return res.status(200).send(flights.slice(0, 3));
  } catch (error) {
    console.error("GET POPULAR FLIGHTS ERROR:", error);
    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// SEARCH FLIGHTS
module.exports.searchFlights = async (req, res) => {
  try {
    const { departureAirport, arrivalAirport, date, passengers } = req.query;

    if (!departureAirport || !arrivalAirport || !date || !passengers) {
      return res.status(400).send({
        message: "Departure, arrival, date and passengers are required",
      });
    }

    const passengerCount = Number(passengers);

    if (isNaN(passengerCount) || passengerCount < 1) {
      return res.status(400).send({
        message: "Invalid passenger count",
      });
    }

    // Extract 3-letter airport code if in format "City (CODE)" or "CODE"
    const parseAirportCode = (input) => {
      if (!input) return "";
      const match = String(input).match(/\(([A-Za-z]{3})\)/);
      if (match) return match[1].toUpperCase();
      return String(input).trim().toUpperCase();
    };

    const depCode = parseAirportCode(departureAirport);
    const arrCode = parseAirportCode(arrivalAirport);

    const startDate = new Date(`${date}T00:00:00.000Z`);
    const endDate = new Date(`${date}T23:59:59.999Z`);

    const flights = await Flight.find({
      departureAirport: { $regex: new RegExp(depCode, "i") },
      arrivalAirport: { $regex: new RegExp(arrCode, "i") },

      departureDateTime: {
        $gte: startDate,
        $lte: endDate,
      },

      availableSeats: {
        $gte: passengerCount,
      },

      status: {
        $in: ["scheduled", "boarding"],
      },
    }).sort({
      departureDateTime: 1,
    });

    return res.status(200).send({
      count: flights.length,
      flights,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// GET SPECIFIC FLIGHT
module.exports.getSpecificFlight = async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.flightId);

    if (!flight) {
      return res.status(404).send({
        message: "Flight not found",
      });
    }

    return res.status(200).send(flight);
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// ADMIN - ADD FLIGHT
module.exports.addFlight = async (req, res) => {
  try {
    const {
      flightNumber,
      airline,
      departureAirport,
      arrivalAirport,
      departureDateTime,
      arrivalDateTime,
      duration,
      aircraft,
      availableSeats,
      basePrice,
      status,
    } = req.body;

    if (
      !flightNumber ||
      !airline ||
      !departureAirport ||
      !arrivalAirport ||
      !departureDateTime ||
      !arrivalDateTime ||
      duration === undefined ||
      availableSeats === undefined ||
      basePrice === undefined
    ) {
      return res.status(400).send({
        message: "All required flight fields must be provided",
      });
    }

    if (departureAirport === arrivalAirport) {
      return res.status(400).send({
        message: "Departure and arrival airports cannot be the same",
      });
    }

    const existingFlight = await Flight.findOne({
      flightNumber,
      departureDateTime: new Date(departureDateTime),
    });

    if (existingFlight) {
      return res.status(409).send({
        message: "Duplicate flight schedule already exists",
      });
    }

    const newFlight = new Flight({
      flightNumber,
      airline,
      departureAirport,
      arrivalAirport,
      departureDateTime,
      arrivalDateTime,
      duration,
      aircraft,
      availableSeats,
      basePrice,
      status: status || "scheduled",
    });

    await newFlight.save();

    return res.status(201).send({
      message: "Flight added successfully",
      flight: newFlight,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// ADMIN - UPDATE FLIGHT
module.exports.updateFlight = async (req, res) => {
  try {
    const updatedFlight = await Flight.findByIdAndUpdate(
      req.params.flightId,
      req.body,
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!updatedFlight) {
      return res.status(404).send({
        message: "Flight not found",
      });
    }

    return res.status(200).send({
      message: "Flight updated successfully",
      flight: updatedFlight,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// ADMIN - DELETE FLIGHT
module.exports.deleteFlight = async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.flightId);

    if (!flight) {
      return res.status(404).send({
        message: "Flight not found",
      });
    }

    const Booking = require("../models/Booking");

    const existingBooking = await Booking.findOne({
      flightId: flight._id,
      bookingStatus: {
        $in: ["pending", "confirmed"],
      },
    });

    if (existingBooking) {
      return res.status(400).send({
        message: "Cannot delete a flight with active bookings",
      });
    }

    await Flight.findByIdAndDelete(req.params.flightId);

    return res.status(200).send({
      message: "Flight deleted successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};
