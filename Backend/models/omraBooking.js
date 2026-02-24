const mongoose = require('mongoose');

const omraBookingSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  typeOfService: {
    type: String,
    enum: ['trips', 'ticket', 'hotel', 'omra', 'transfer','assurance voyage'],
    required: true
  },
  payments: [{
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    method: {
      type: String,
      enum: ['cheque', 'virement', 'espece', 'traite'],
      required: true
    },
    traiteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Kembyel',
      required: function() {
        return this.method === 'traite';
      }
    },
    paymentDate: {
      type: Date,
      default: Date.now
    },
    note: {
      type: String,
      trim: true,
      maxlength: 200
    }
  }],
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  remainingPayment: {
    type: Number,
    min: 0
  },
  note: {
    type: String,
    trim: true,
    maxlength: 500
  }
}, { 
  timestamps: true 
});

// Pre-save middleware to calculate remaining payment
omraBookingSchema.pre('save', function(next) {
  if (this.isModified('totalPrice') || this.isModified('payments')) {
    // Calculate total payments
    const totalPayments = this.payments.reduce((total, payment) => {
      return total + (payment.amount || 0);
    }, 0);
    
    this.remainingPayment = this.totalPrice - totalPayments;
    
    // Ensure remaining payment doesn't go below 0
    if (this.remainingPayment < 0) {
      this.remainingPayment = 0;
    }
  }
  next();
});

// Virtual for total payments
omraBookingSchema.virtual('totalPayments').get(function() {
  return this.payments.reduce((total, payment) => {
    return total + (payment.amount || 0);
  }, 0);
});

// Virtual for payment status
omraBookingSchema.virtual('paymentStatus').get(function() {
  const totalPaid = this.totalPayments;
  
  if (totalPaid >= this.totalPrice) {
    return 'paid';
  } else if (totalPaid > 0) {
    return 'partial';
  } else {
    return 'unpaid';
  }
});

// Virtual for payment count
omraBookingSchema.virtual('paymentCount').get(function() {
  return this.payments ? this.payments.length : 0;
});

// Ensure virtual fields are serialized
omraBookingSchema.set('toJSON', { virtuals: true });

const OmraBooking = mongoose.model('OmraBooking', omraBookingSchema);
module.exports = OmraBooking;