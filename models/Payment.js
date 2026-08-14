const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      unique: true,
    },

    paymentMethod: {
      type: String,
      enum: ["card", "gcash", "paypal", "mock"],
      required: true,
    },

    paymentDate: {
      type: Date,
      default: Date.now,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },

    transactionReference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

paymentSchema.index({ bookingId: 1 });
paymentSchema.index({ transactionReference: 1 });

module.exports = mongoose.model("Payment", paymentSchema);
