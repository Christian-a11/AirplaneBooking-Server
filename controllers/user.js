const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// REGISTER USER
module.exports.registerUser = async (req, res) => {
  try {
    const { firstName, lastName, email, password, mobileNo } = req.body;

    if (!firstName || !lastName || !email || !password || !mobileNo) {
      return res.status(400).send({
        message: "All fields are required",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).send({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      mobileNo,
      isAdmin: false,
    });

    await newUser.save();

    return res.status(201).send({
      message: "User registered successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// LOGIN USER
module.exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).send({
        message: "Invalid email or password",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).send({
        message: "Invalid email or password",
      });
    }

    const accessToken = jwt.sign(
      {
        id: user._id,
        email: user.email,
        isAdmin: user.isAdmin,
      },
      process.env.JWT_SECRET_KEY,
      {
        expiresIn: "1d",
      },
    );

    return res.status(200).send({
      message: "Login successful",
      access: accessToken,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// GET OWN DETAILS
module.exports.getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).send({
        message: "User not found",
      });
    }

    return res.status(200).send(user);
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// UPDATE OWN DETAILS
module.exports.updateUserDetails = async (req, res) => {
  try {
    const { firstName, lastName, mobileNo } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        firstName,
        lastName,
        mobileNo,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).send({
        message: "User not found",
      });
    }

    return res.status(200).send({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// ADMIN - GET ALL USERS
module.exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    return res.status(200).send(users);
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// ADMIN - GET USER BY ID
module.exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select("-password");

    if (!user) {
      return res.status(404).send({
        message: "User not found",
      });
    }

    return res.status(200).send(user);
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};

// ADMIN - UPDATE USER STATUS
module.exports.updateUserStatus = async (req, res) => {
  try {
    const { isAdmin } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.params.userId,
      {
        isAdmin,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).send({
        message: "User not found",
      });
    }

    return res.status(200).send({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).send({
      message: "Internal server error",
    });
  }
};
