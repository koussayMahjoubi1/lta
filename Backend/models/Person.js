const mongoose = require("mongoose");

const personSchema = new mongoose.Schema({
  name: { type: String, required: true },
  cin: { type: String, required: true, unique: true },
  payment: {
    total: { type: Number, required: true },
    paid: { type: Number, required: true },
    remaining: { type: Number, required: true },
  },
  omara: { type: mongoose.Schema.Types.ObjectId, ref: "Omara" },
});

module.exports = mongoose.model("Person", personSchema);
