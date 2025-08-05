// In server/routes/chat.js
const express = require('express');
const router = express.Router();
const axios = require('axios');
const authMiddleware = require('./authMiddleware'); // Middleware to protect the route

// @route   POST /api/chat/message
// @desc    Relay a message to the Python AI service and return its response
// @access  Private (only logged-in users)
router.post('/message', authMiddleware, async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ msg: 'Message is required' });
  }

  try {
    // Forward the user's message to the Python Flask API on port 5002
    const pythonApiResponse = await axios.post('http://localhost:5002/predict', {
      message: message,
    });

    // Send the complete response from the Python API back to the React front-end
    res.json(pythonApiResponse.data);

  } catch (error) {
    console.error('Error communicating with Python API:', error.response ? error.response.data : error.message);
    res.status(500).json({
        response_text: "I'm having some trouble thinking right now. Please try again in a moment.",
        predicted_tag: 'server_error',
        xai_explanation: 'The application server could not communicate with the machine learning service.'
    });
  }
});

module.exports = router;