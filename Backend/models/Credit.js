const mongoose = require("mongoose");

const CreditSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true, // Name of the person who owes money
  },
  amount: {
    type: Number,
    required: true, // Amount of money owed
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User", // Reference to the User model
    required: true,
  },
  note: {
    type: String,
    trim: true,
    maxlength: 500,
  },
  createdAt: {
    type: Date,
    default: Date.now, // Timestamp for when the record was created
  },
}  ,{ timestamps: true } // This automatically adds createdAt and updatedAt fields
);

module.exports = mongoose.model("Credit", CreditSchema);