const Payment = require("../models/Payment");
const Booking = require("../models/Booking");

const generateTransactionReference = () => {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  let reference = "TXN-";

  for (let i = 0; i < 10; i++) {
    reference += characters.charAt(
      Math.floor(Math.random() * characters.length),
    );
  }

  return reference;
};

// CREATE PAYMENT
module.exports.createPayment = async (req, res) => {
  try {
    const { bookingId, paymentMethod } = req.body;

    if (!bookingId || !paymentMethod) {
      return res.status(400).send({
        message: "Booking and payment method are required",
      });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      userId: req.user.id,
    });

    if (!booking) {
      return res.status(404).send({
        message: "Booking not found",
      });
    }

    if (booking.bookingStatus === "cancelled") {
      return res.status(400).send({
        message: "Cannot pay for a cancelled booking",
      });
    }

    const existingPayment = await Payment.findOne({
      bookingId,
    });

    if (existingPayment) {
      return res.status(409).send({
        message: "Payment already exists for this booking",
      });
    }

    const payment = new Payment({
      bookingId,
      paymentMethod,
      amount: booking.totalPrice,
      paymentStatus: "paid",
      transactionReference: generateTransactionReference(),
    });

    await payment.save();

    booking.bookingStatus = "confirmed";

    await booking.save();

    return res.status(201).send({
      message: "Payment successful",
      payment,
      booking,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// GET PAYMENT BY BOOKING
module.exports.getPaymentByBooking = async (req, res) => {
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

    const payment = await Payment.findOne({
      bookingId: booking._id,
    });

    if (!payment) {
      return res.status(404).send({
        message: "Payment not found",
      });
    }

    return res.status(200).send(payment);
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// GET SPECIFIC PAYMENT
module.exports.getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.paymentId);

    if (!payment) {
      return res.status(404).send({
        message: "Payment not found",
      });
    }

    const query = { _id: payment.bookingId };
    if (!req.user.isAdmin) {
      query.userId = req.user.id;
    }

    const booking = await Booking.findOne(query);

    if (!booking) {
      return res.status(403).send({
        message: "You are not authorized to access this payment",
      });
    }

    return res.status(200).send(payment);
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// ADMIN - UPDATE PAYMENT STATUS
module.exports.updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;

    const allowedStatuses = ["pending", "paid", "failed", "refunded"];

    if (!allowedStatuses.includes(paymentStatus)) {
      return res.status(400).send({
        message: "Invalid payment status",
      });
    }

    const payment = await Payment.findByIdAndUpdate(
      req.params.paymentId,
      {
        paymentStatus,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!payment) {
      return res.status(404).send({
        message: "Payment not found",
      });
    }

    return res.status(200).send({
      message: "Payment status updated successfully",
      payment,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};
