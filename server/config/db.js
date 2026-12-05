const mongoose = require("mongoose");

// Connects to MongoDB Atlas using the connection string from .env
const connectDB = async () => {
  const conn = await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB connected: ${conn.connection.host}`);
};

module.exports = connectDB;
