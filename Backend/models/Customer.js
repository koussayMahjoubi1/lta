const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  cin: { type: String}, // Customer Identification Number
  name: { type: String, required: true },
  phoneNumber: { type: String, required: true }, // Customer's phone number
  address: { type: String, required: true }, // Customer's address
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // User associated with the customer
  createdAt: { type: Date, default: Date.now } // Date of creation
});

const Customer = mongoose.model('Customer', customerSchema);
module.exports = Customer;