const Booking = require("../models/Booking");
const Flight = require("../models/Flight");
const Passenger = require("../models/Passenger");

// Generate 6-character PNR
const generateBookingReference = () => {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  let reference = "";

  for (let i = 0; i < 6; i++) {
    reference += characters.charAt(
      Math.floor(Math.random() * characters.length),
    );
  }

  return reference;
};

// CREATE BOOKING
module.exports.createBooking = async (req, res) => {
  try {
    const { flightId, passengers } = req.body;

    if (!flightId || !passengers || !Array.isArray(passengers)) {
      return res.status(400).send({
        message: "Flight and passenger information are required",
      });
    }

    if (passengers.length < 1) {
      return res.status(400).send({
        message: "At least one passenger is required",
      });
    }

    const flight = await Flight.findOneAndUpdate(
      {
        _id: flightId,

        status: {
          $in: ["scheduled", "boarding"],
        },

        availableSeats: {
          $gte: passengers.length,
        },
      },
      {
        $inc: {
          availableSeats: -passengers.length,
        },
      },
      {
        returnDocument: "after",
      },
    );

    if (!flight) {
      return res.status(400).send({
        message: "Flight is unavailable or does not have enough seats",
      });
    }

    let bookingReference = generateBookingReference();

    let existingReference = await Booking.findOne({
      bookingRef: bookingReference,
    });

    while (existingReference) {
      bookingReference = generateBookingReference();

      existingReference = await Booking.findOne({
        bookingRef: bookingReference,
      });
    }

    const totalPrice = flight.basePrice * passengers.length;

    const newBooking = new Booking({
      userId: req.user.id,
      flightId: flight._id,
      passengerCount: passengers.length,
      bookingRef: bookingReference,
      totalPrice,
      bookingStatus: "pending",
    });

    const savedBooking = await newBooking.save();

    const passengerDocuments = passengers.map((passenger) => ({
      bookingId: savedBooking._id,

      firstName: passenger.firstName,
      lastName: passenger.lastName,
      dateOfBirth: passenger.dateOfBirth,
      gender: passenger.gender,
      nationality: passenger.nationality,
      passportNumber: passenger.passportNumber,
    }));

    await Passenger.insertMany(passengerDocuments);

    return res.status(201).send({
      message: "Booking created successfully",
      booking: savedBooking,
      passengers: passengerDocuments,
    });
  } catch (error) {
    console.error("CREATE BOOKING ERROR:", error);

    return res.status(500).send({
      message: error.message || "Internal server error",
    });
  }
};

// GET MY BOOKINGS
module.exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.user.id,
    })
      .populate("flightId")
      .sort({
        bookingDate: -1,
      });

    return res.status(200).send(bookings);
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// GET SPECIFIC BOOKING
module.exports.getSpecificBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      userId: req.user.id,
    }).populate("flightId");

    if (!booking) {
      return res.status(404).send({
        message: "Booking not found",
      });
    }

    const passengers = await Passenger.find({
      bookingId: booking._id,
    });

    return res.status(200).send({
      booking,
      passengers,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// CANCEL BOOKING
module.exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      userId: req.user.id,
    });

    if (!booking) {
      return res.status(404).send({
        message: "Booking not found",
      });
    }

    if (
      booking.bookingStatus === "cancelled" ||
      booking.bookingStatus === "completed"
    ) {
      return res.status(400).send({
        message: "Booking is no longer eligible for cancellation",
      });
    }

    await Flight.findByIdAndUpdate(
      booking.flightId,
      {
        $inc: {
          availableSeats: booking.passengerCount,
        },
      },
      {
        returnDocument: "after",
      },
    );

    booking.bookingStatus = "cancelled";

    await booking.save();

    return res.status(200).send({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// ADMIN - GET ALL BOOKINGS
module.exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("userId", "-password")
      .populate("flightId")
      .sort({
        bookingDate: -1,
      });

    return res.status(200).send(bookings);
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// ADMIN - UPDATE BOOKING STATUS
module.exports.updateBookingStatus = async (req, res) => {
  try {
    const { bookingStatus } = req.body;

    const allowedStatuses = ["pending", "confirmed", "cancelled", "completed"];

    if (!allowedStatuses.includes(bookingStatus)) {
      return res.status(400).send({
        message: "Invalid booking status",
      });
    }

    const booking = await Booking.findById(req.params.bookingId);

    if (!booking) {
      return res.status(404).send({
        message: "Booking not found",
      });
    }

    booking.bookingStatus = bookingStatus;

    await booking.save();

    return res.status(200).send({
      message: "Booking status updated successfully",
      booking,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};
