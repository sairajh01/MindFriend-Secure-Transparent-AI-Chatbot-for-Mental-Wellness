const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Import the User model we created
const User = require('../models/User');

// Middleware to verify a user's token (This is unchanged and correct)
const authMiddleware = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};


// @route   POST /api/auth/signup (This is unchanged and correct)
router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email: email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }
    user = new User({ name, email, password });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();
    const payload = { user: { id: user.id } };
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
      (err, token) => {
        if (err) throw err;
        res.status(201).json({ token });
      }
    );
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});


// @route   POST /api/auth/login (This is unchanged and correct)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid Credentials' });
    }
    const payload = { user: { id: user.id } };
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});


// =================================================================
// UPDATED ROUTE TO HANDLE DETAILED USER INFO
// @route   PUT /api/auth/userinfo
// @desc    Update a logged-in user's detailed information
// =================================================================
router.put('/userinfo', authMiddleware, async (req, res) => {
  try {
    // 1. Get ALL the new, detailed data from the request body
    const { age, gender, primaryConcerns, therapyStatus, goals } = req.body;

    // 2. Prepare an object with all the fields we want to update
    const updatedFields = {
      age,
      gender,
      primaryConcerns,
      therapyStatus,
      goals,
    };

    // 3. Find the user by their ID (from the token) and update their document
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updatedFields }, // Use the object containing all new data
      { new: true }
    ).select('-password'); // Don't send the password back

    // 4. Send the updated user profile back as confirmation
    res.json(updatedUser);
    
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});


module.exports = router;

router.get('/me', authMiddleware, async (req, res) => {
  try {
    // req.user.id is attached by the authMiddleware
    const user = await User.findById(req.user.id).select('-password'); // Find user but exclude password
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});