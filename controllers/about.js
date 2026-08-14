module.exports.getAboutInformation = (req, res) => {
  return res.status(200).send({
    companyName: "Airplane Flight Booking System",
    mission:
      "To provide a convenient, secure, and efficient platform for planning and managing travel.",
    services: [
      "Flight reservations",
      "Flight schedule browsing",
      "Booking management",
      "Customer support",
    ],
    contact: {
      email: "support@example.com",
      phone: "+63 000 000 0000",
    },
    customerSupport: {
      availability: "Monday - Friday",
      hours: "8:00 AM - 5:00 PM",
    },
    faqs: [
      {
        question: "How can I book a flight?",
        answer:
          "Search for an available flight, provide passenger information, and confirm your booking.",
      },
      {
        question: "Can I cancel my booking?",
        answer:
          "Eligible bookings can be cancelled from the Manage Booking section.",
      },
    ],
  });
};
