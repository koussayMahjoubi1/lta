const mongoose = require('mongoose');

const omraSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  capacity: {
    type: Number,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  duration: {
    type: Number, // Duration in days
    required: true
  },
  photo: {
    type: String, // URL or path to the photo
    required: false
  }
}, { timestamps: true });

const Omra = mongoose.model('Omra', omraSchema);
module.exports = Omra;
