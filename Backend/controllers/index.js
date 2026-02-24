const authController = require("./authController");
const hotelController = require("./HotelController");
const tripController = require("./TripController");
const bookingController = require("./BookingController");

// Export all controllers as an object
module.exports = {
  authController,
  hotelController,
  tripController,
  bookingController,
};
