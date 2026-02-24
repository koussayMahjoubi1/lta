const express = require('express');
const router = express.Router();
const omraBookingController = require('../controllers/omraBookingController');

// Create a new booking
router.post('/', omraBookingController.createBooking);

// Get all bookings with optional filters and pagination
// Query params: page, limit, typeOfService, paymentStatus
router.get('/', omraBookingController.getAllBookings);

// Get booking statistics
router.get('/stats', omraBookingController.getBookingStats);

// Search bookings by customer info
// Query param: query
router.get('/search', omraBookingController.searchBookings);

// Get bookings by customer ID
router.get('/customer/:customerId', omraBookingController.getBookingsByCustomer);

// Get booking by ID
router.get('/:id', omraBookingController.getBooking);

// Update booking by ID
router.put('/:id', omraBookingController.updateBooking);

// Add additional payment to booking
router.patch('/:id/payment', omraBookingController.addPayment);

// Delete booking by ID
router.delete('/:id', omraBookingController.deleteBooking);

module.exports = router;