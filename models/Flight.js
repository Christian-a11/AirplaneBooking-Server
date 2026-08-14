const mongoose = require("mongoose");

const flightSchema = new mongoose.Schema(
  {
    flightNumber: {
      type: String,
      required: true,
      trim: true,
    },

    airline: {
      type: String,
      required: true,
      trim: true,
    },

    departureAirport: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    arrivalAirport: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },

    departureDateTime: {
      type: Date,
      required: true,
    },

    arrivalDateTime: {
      type: Date,
      required: true,
    },

    duration: {
      type: Number,
      required: true,
      min: 0,
    },

    aircraft: {
      type: String,
      required: true,
      trim: true,
    },

    availableSeats: {
      type: Number,
      required: true,
      min: 0,
    },

    basePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["scheduled", "boarding", "departed", "completed", "cancelled"],
      default: "scheduled",
    },
  },
  {
    timestamps: true,
  },
);

// Useful for flight search
flightSchema.index({
  departureAirport: 1,
  arrivalAirport: 1,
  departureDateTime: 1,
});

flightSchema.index({
  airline: 1,
});

module.exports = mongoose.model("Flight", flightSchema);
