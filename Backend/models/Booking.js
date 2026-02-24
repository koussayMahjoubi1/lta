const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    bookingReference: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    serviceType: {
        type: String,
        enum: ['trip', 'hotel', 'flight', 'ferry', 'transfer'],
        default: 'trip',
    },
    serviceId: { type: String },
    serviceName: { type: String },
    serviceImage: { type: String },

    // Customer info
    user: {
        firstName: { type: String, required: true },
        lastName: { type: String },
        email: { type: String, required: true },
        phone: { type: String },
        nationality: { type: String },
    },

    // Booking details
    adults: { type: Number, default: 1 },
    children: { type: Number, default: 0 },
    startDate: { type: Date },
    endDate: { type: Date },
    specialRequests: { type: String },

    // Additional fields for flights/ferries/transfers
    departurePort: { type: String },
    arrivalPort: { type: String },
    crossingType: { type: String },
    cabinType: { type: String },
    vehicleType: { type: String },
    airline: { type: String },
    class: { type: String },

    // Transfer specific fields
    pickupAddress: { type: String },
    dropoffAddress: { type: String },
    preferredDate: { type: Date },
    transferType: { type: String },
    region: { type: String },
    tripType: { type: String },

    travellers: [{
        type: { type: String },
        firstName: { type: String },
        lastName: { type: String },
        dob: { type: Date },
        passport: { type: String },
    }],

    // Pricing
    price: { type: Number, default: 0 },
    childPrice: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    totalPrice: { type: Number, default: 0 },
    currency: { type: String, default: 'TND' },

    status: {
        type: String,
        enum: ['confirmed', 'pending', 'canceled', 'completed', 'checked-in', 'checked-out'],
        default: 'confirmed',
    },

    // Payment Info
    paymentStatus: {
        type: String,
        enum: ['unpaid', 'partially_paid', 'paid'],
        default: 'unpaid',
    },
    paidAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
