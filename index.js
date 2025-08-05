const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables IMMEDIATELY at the top
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5001;

// --- CONNECT TO MONGODB ---
// Check if the MONGO_URI is loaded
if (!process.env.MONGO_URI) {
    console.error("FATAL ERROR: MONGO_URI is not defined in .env file");
    process.exit(1); // Exit the application
}

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connection SUCCESS");
    // Only start the server if the database connection is successful
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection FAIL:", error);
    process.exit(1);
  });


// Test route
app.use('/api/auth', require('./routes/auth'));
app.use('/api/chat', require('./routes/chat'));

app.get('/', (req, res) => {
  res.send('Hello from the AI Chatbot Server!');
});