const mongoose = require('mongoose');

// Define the schema for the Users collection
const userSchema = new mongoose.Schema({
  // Logical user ID (different from MongoDB _id)
  id: {
    type: Number,
    required: true,
    unique: true
  },
  // User's first name
  first_name: {
    type: String,
    required: true
  },
  // User's last name
  last_name: {
    type: String,
    required: true
  },
  // User's birthday
  birthday: {
    type: Date,
    required: true
  }
});

// Create and export the User model
const User = mongoose.model('User', userSchema);

module.exports = User;
