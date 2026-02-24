const mongoose = require('mongoose');

const itinerarySchema = new mongoose.Schema({
    day: { type: String, required: true },
    meals: { type: String, required: true },
    accommodation: { type: String, required: true },
    activities: [{
        activityName: { type: String, required: true },
        description: { type: String },
        activityTime: { type: String }
    }]
}, { timestamps: true });

const tripSchema = new mongoose.Schema({
    title: { type: String, required: true },
    tripType: {
        type: String,
        enum: ['cultural', 'adventure', 'beach'],
        required: true
    },
    description: { type: String, required: true },
    transportType: {
        type: String,
        enum: ['flight', 'bus', 'train', 'cruise'],
        default: 'bus'
    },
    transport: { type: String },
    departureCity: { type: String, required: true },
    destination: { type: String, required: true },
    duration: { type: Number, required: true },
    departureDate: { type: Date, required: true },
    returnDate: { type: Date },
    departureOptions: {
        type: String,
        enum: ['go_only', 'go_and_back'],
        default: 'go_and_back'
    },
    includedServices: [{ type: String }],
    excludedServices: [{ type: String }],
    notIncludedServices: [{ type: String }], // Add for compatibility
    tripHighlights: [{ type: String }],
    images: [{ type: String }],
    price: [{
        basePrice: { type: Number },
        discounts: { type: Number, default: 0 }
    }],
    maxParticipants: { type: Number },
    travelerType: {
        type: String,
        enum: ['adult', 'child', 'senior', 'any'],
        default: 'any'
    },
    itinerary: [itinerarySchema],
    status: {
        type: String,
        enum: ['active', 'sold_out', 'upcoming', 'archived', 'canceled'],
        default: 'active'
    },
    accommodationDetails: { type: String }, // Changed from Boolean
    guideAvailable: { type: Boolean, default: false },
    mealsIncluded: { type: Boolean, default: false },
    bookingConstraints: {
        minBookingDays: { type: Number },
        cancellationPolicy: { type: String }
    }
}, { timestamps: true });

module.exports = mongoose.model('Trip', tripSchema);
