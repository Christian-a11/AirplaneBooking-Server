const express = require("express");
const router = express.Router();

const { getAboutInformation } = require("../controllers/about");

router.get("/", getAboutInformation);

module.exports = router;
