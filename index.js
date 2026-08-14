require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const userRoutes = require("./routes/user");
const flightRoutes = require("./routes/flight");
const bookingRoutes = require("./routes/booking");
const passengerRoutes = require("./routes/passenger");
const paymentRoutes = require("./routes/payment");
const aboutRoutes = require("./routes/about");
const app = express();

mongoose.connect(process.env.MONGODB_STRING);

let db = mongoose.connection;

db.on("error", console.error.bind(console, "connection error"));
db.once("open", async () => {
  console.log("We're connected to the cloud database");
  try {
    const Booking = require("./models/Booking");
    await Booking.syncIndexes();
  } catch (e) {
    console.log("Sync indexes notice:", e.message);
  }
});

app.use(cors());

app.use(express.json());

// Routes
app.use("/users", userRoutes);
app.use("/flights", flightRoutes);
app.use("/bookings", bookingRoutes);
app.use("/passengers", passengerRoutes);
app.use("/payments", paymentRoutes);
app.use("/about", aboutRoutes);

// Server
if (require.main === module) {
  app.listen(process.env.PORT, () =>
    console.log(`Server is running at port ${process.env.PORT}`),
  );
}

module.exports = { app, mongoose };
