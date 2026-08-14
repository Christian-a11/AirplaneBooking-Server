const Passenger = require("../models/Passenger");
const Booking = require("../models/Booking");

// ADD PASSENGER
module.exports.addPassenger = async (req, res) => {
  try {
    const {
      bookingId,
      firstName,
      lastName,
      dateOfBirth,
      gender,
      nationality,
      passportNumber,
    } = req.body;

    if (
      !bookingId ||
      !firstName ||
      !lastName ||
      !dateOfBirth ||
      !gender ||
      !nationality ||
      !passportNumber
    ) {
      return res.status(400).send({
        message: "All passenger fields are required",
      });
    }

    const query = { _id: bookingId };
    if (!req.user.isAdmin) {
      query.userId = req.user.id;
    }
    const booking = await Booking.findOne(query);

    if (!booking) {
      return res.status(404).send({
        message: "Booking not found",
      });
    }

    if (booking.bookingStatus === "cancelled") {
      return res.status(400).send({
        message: "Cannot add passenger to a cancelled booking",
      });
    }

    const passenger = new Passenger({
      bookingId,
      firstName,
      lastName,
      dateOfBirth,
      gender,
      nationality,
      passportNumber,
    });

    await passenger.save();

    return res.status(201).send({
      message: "Passenger added successfully",
      passenger,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// GET PASSENGERS FOR BOOKING
module.exports.getBookingPassengers = async (req, res) => {
  try {
    const query = { _id: req.params.bookingId };
    if (!req.user.isAdmin) {
      query.userId = req.user.id;
    }
    const booking = await Booking.findOne(query);

    if (!booking) {
      return res.status(404).send({
        message: "Booking not found",
      });
    }

    const passengers = await Passenger.find({
      bookingId: booking._id,
    });

    return res.status(200).send(passengers);
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// GET SPECIFIC PASSENGER
module.exports.getSpecificPassenger = async (req, res) => {
  try {
    const passenger = await Passenger.findById(req.params.passengerId);

    if (!passenger) {
      return res.status(404).send({
        message: "Passenger not found",
      });
    }

    const query = { _id: passenger.bookingId };
    if (!req.user.isAdmin) {
      query.userId = req.user.id;
    }
    const booking = await Booking.findOne(query);

    if (!booking) {
      return res.status(403).send({
        message: "You are not authorized to access this passenger",
      });
    }

    return res.status(200).send(passenger);
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// UPDATE PASSENGER
module.exports.updatePassenger = async (req, res) => {
  try {
    const passenger = await Passenger.findById(req.params.passengerId);

    if (!passenger) {
      return res.status(404).send({
        message: "Passenger not found",
      });
    }

    const query = { _id: passenger.bookingId };
    if (!req.user.isAdmin) {
      query.userId = req.user.id;
    }
    const booking = await Booking.findOne(query);

    if (!booking) {
      return res.status(403).send({
        message: "You are not authorized to update this passenger",
      });
    }

    if (booking.bookingStatus === "cancelled") {
      return res.status(400).send({
        message: "Cannot update passenger for a cancelled booking",
      });
    }

    const updatedPassenger = await Passenger.findByIdAndUpdate(
      req.params.passengerId,
      req.body,
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    return res.status(200).send({
      message: "Passenger updated successfully",
      passenger: updatedPassenger,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// DELETE PASSENGER
module.exports.deletePassenger = async (req, res) => {
  try {
    const passenger = await Passenger.findById(req.params.passengerId);

    if (!passenger) {
      return res.status(404).send({
        message: "Passenger not found",
      });
    }

    const query = { _id: passenger.bookingId };
    if (!req.user.isAdmin) {
      query.userId = req.user.id;
    }
    const booking = await Booking.findOne(query);

    if (!booking) {
      return res.status(403).send({
        message: "You are not authorized to delete this passenger",
      });
    }

    if (booking.bookingStatus === "confirmed") {
      return res.status(400).send({
        message: "Cannot delete passenger from a confirmed booking",
      });
    }

    await Passenger.findByIdAndDelete(req.params.passengerId);

    return res.status(200).send({
      message: "Passenger deleted successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};
