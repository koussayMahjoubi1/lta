const express = require('express');
const router = express.Router();
const { authController, hotelController, tripController, bookingController } = require('../controllers/');
const statsCompatibilityController = require('../controllers/StatsCompatibilityController');
const { handleMulterError } = require("../config/cloudinary");

// Authentication Proxy
router.post('/login', authController.login);
router.post('/register', authController.register);
router.post('/forgot-password', authController.requestPasswordReset);
router.post('/reset-password/:token', authController.resetPassword);

// Hotel & City API (MyGo Integration)
router.get('/city', hotelController.getCities);
router.post('/hotel/list', hotelController.searchHotels);
router.post('/hotel/detail', hotelController.getHotelDetail);
router.post('/hotel/search', hotelController.searchHotels);

// Trips & Tours API
router.get('/trips', tripController.getAllTrips);
router.post('/trips', handleMulterError("images", 10), tripController.createTrip);
router.get('/trips/:id', tripController.getTripById);
router.put('/trips/:id', handleMulterError("images", 10), tripController.updateTrip);
router.delete('/trips/:id', tripController.deleteTrip);
router.get('/trips/type/:type', tripController.getTripsByType);
router.get('/tours', tripController.getAllTrips);
router.get('/tours/', tripController.getAllTrips);
router.get('/tours/:id', tripController.getTripById);

// Other Frontend Compatibility Stubs
router.post('/partner-sync/sync/:target', (req, res) => {
    console.log(`Sync requested for target: ${req.params.target}`);
    res.status(200).json({ success: true, message: "Syncing data Successfully" });
});

router.get('/categorie', (req, res) => res.status(200).json({ success: true, data: [] }));
router.get('/category', (req, res) => res.status(200).json({ success: true, data: [] }));
router.get('/tag', (req, res) => res.status(200).json({ success: true, data: [] }));

router.get('/banner', (req, res) => res.status(200).json({ success: true, data: [] }));
router.get('/banner/user/active', (req, res) => res.status(200).json({ success: true, data: [] }));

router.get('/omra/type/standard', (req, res) => res.status(200).json([]));
router.get('/omra/type/premium', (req, res) => res.status(200).json([]));
router.get('/vip-omra', (req, res) => res.status(200).json([]));

// Bookings
router.get('/booking/hotels', (req, res) => res.status(200).json({ success: true, data: [] }));
router.post('/booking/hotels', (req, res) => res.status(201).json({
    success: true,
    data: { bookingReference: "LTA-BK-HOTEL-" + Math.random().toString(36).substring(2, 7).toUpperCase() }
}));

// Service Bookings (persisted to DB)
router.get('/booking', bookingController.getAllBookings);
router.get('/booking/services', bookingController.getAllBookings);
router.get('/booking/services/:id', bookingController.getById);
router.delete('/booking/services/:id', bookingController.deleteBooking);
router.get('/bk-service', bookingController.getAllBookings);
router.post('/bk-service', bookingController.createBooking);
router.post('/bk-service/', bookingController.createBooking);
router.get('/bk-service/ref/:ref', bookingController.getByReference);
router.get('/bk-hotels', bookingController.getBookingsByServiceType('hotel'));
router.post('/bk-hotels', (req, res) => res.status(201).json({
    success: true,
    data: { bookingReference: "LTA-BK-HOTEL-" + Math.random().toString(36).substring(2, 7).toUpperCase() }
}));

router.get('/flight', bookingController.getBookingsByServiceType('flight'));
router.post('/flight', bookingController.createBooking);
router.get('/flight/:id', bookingController.getById);
router.put('/flight/:id', bookingController.updateBooking);
router.delete('/flight/:id', bookingController.deleteBooking);

router.get('/ferry', bookingController.getBookingsByServiceType('ferry'));
router.post('/ferry', bookingController.createBooking);
router.get('/ferry/:id', bookingController.getById);
router.put('/ferry/:id', bookingController.updateBooking);
router.delete('/ferry/:id', bookingController.deleteBooking);

router.get('/transfer', bookingController.getBookingsByServiceType('transfer'));
router.post('/transfer', bookingController.createBooking);
router.get('/transfer/:id', bookingController.getById);
router.put('/transfer/:id', bookingController.updateBooking);
router.delete('/transfer/:id', bookingController.deleteBooking);

// Admin Stats
router.get('/stat/overview', statsCompatibilityController.getOverview);
router.get('/stat/total', statsCompatibilityController.getTotalStats);

module.exports = router;
