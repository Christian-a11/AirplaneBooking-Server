const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    flightId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Flight",
      required: true,
    },

    passengerCount: {
      type: Number,
      required: true,
      min: 1,
    },

    bookingRef: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    bookingDate: {
      type: Date,
      default: Date.now,
    },

    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    bookingStatus: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

bookingSchema.index({ userId: 1 });
bookingSchema.index({ flightId: 1 });
bookingSchema.index({ bookingRef: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
