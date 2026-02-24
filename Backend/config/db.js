const mongoose = require("mongoose");
const { dbUri, useMemoryDb } = require("./env");
const { MongoMemoryServer } = require('mongodb-memory-server');
const User = require('../models/User');
const Trip = require('../models/Trip');

// Keep the mongoServer instance in scope so it doesn't get GC'd
let mongoServerInstance = null;

const connectDB = async () => {
  try {
    let uri = dbUri;

    if (useMemoryDb) {
      if (!mongoServerInstance) {
        console.log("Initializing in-memory MongoDB...");
        mongoServerInstance = await MongoMemoryServer.create({
          instance: {
            dbName: 'slimacrm'
          }
        });
        uri = mongoServerInstance.getUri();
        console.log("In-memory MongoDB initialized at:", uri);
      } else {
        uri = mongoServerInstance.getUri();
      }
    }

    // Ensure we aren't already connected
    if (mongoose.connection.readyState === 1) {
      console.log("Database already connected.");
      return;
    }

    // Event Listeners for connection monitoring
    mongoose.connection.on('connected', () => console.log('Mongoose connected to DB'));
    mongoose.connection.on('error', err => console.error('Mongoose selection error:', err));
    mongoose.connection.on('disconnected', () => console.log('Mongoose disconnected'));
    mongoose.connection.on('reconnected', () => console.log('Mongoose reconnected'));
    mongoose.connection.on('fullsetup', () => console.log('Mongoose connected to all replica set members'));

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log(useMemoryDb ? "Connected to in-memory MongoDB" : "MongoDB connected");

    // Auto-seed admin user if using memory DB
    if (useMemoryDb) {
      const adminEmail = 'admin@LTA.com';
      const existingAdmin = await User.findOne({ email: adminEmail });

      if (!existingAdmin) {
        console.log("Seeding default admin user...");
        await User.create({
          username: 'admin',
          email: adminEmail,
          password: 'admin12345678', // Hashed by pre-save hook
          firstName: 'Super',
          lastName: 'Admin',
          role: 'admin',
          isVerified: true,
          phoneNumber: '00000000',
          country: 'Tunisia',
          city: 'Tunis'
        });
        console.log('Admin user created successfully.');
      }

      // Auto-seed tours/trips if empty
      const tripCount = await Trip.countDocuments();
      if (tripCount === 0) {
        console.log("Seeding default trips/tours...");
        const fallbackTrips = [
          {
            title: "Sahara Desert Safari & Star Gazing",
            tripType: "adventure",
            description: "An unforgettable journey into the heart of the Sahara. Experience camel treks, traditional campfires, and the most clear night skies you've ever seen.",
            transportType: "bus",
            transport: "4x4 Luxury Land Cruiser",
            departureCity: "Tunis",
            destination: "Douz",
            duration: 3,
            departureDate: new Date(Date.now() + 86400000 * 7),
            departureOptions: "go_and_back",
            includedServices: ["Accommodation", "All meals", "Guided tours", "Equipment"],
            excludedServices: ["Personal expenses", "Tips"],
            tripHighlights: ["Camel Trek", "Luxury Camping", "Sunset over Dunes", "Local Music"],
            images: ["https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&q=80&w=800"],
            price: [{ basePrice: 850, discounts: 45 }],
            maxParticipants: 12,
            travelerType: "any",
            status: "active",
            accommodationDetails: "Luxury Desert Camp with full amenities",
            guideAvailable: true,
            itinerary: [
              {
                day: "Day 1",
                meals: "Lunch, Dinner",
                activities: [{ activityName: "Arrival in Douz", description: "Welcome tea and orientation" }],
                accommodation: "Desert Camp"
              }
            ]
          },
          {
            title: "The Roman Heritage: Carthage & El Jem",
            tripType: "cultural",
            description: "Step back in time as you explore the magnificent ruins of Carthage and the world-famous El Jem amphitheatre.",
            transportType: "bus",
            transport: "Premium Touring Coach",
            departureCity: "Tunis",
            destination: "Carthage",
            duration: 1,
            departureDate: new Date(Date.now() + 86400000 * 3),
            departureOptions: "go_and_back",
            includedServices: ["Transportation", "Entry fees", "Professional guide", "Lunch"],
            excludedServices: ["Drinks", "Personal purchases"],
            tripHighlights: ["UNESCO Sites", "Roman Mosaics", "History Experts", "Ancient Ruins"],
            images: ["https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&q=80&w=800"],
            price: [{ basePrice: 320, discounts: 15 }],
            maxParticipants: 20,
            travelerType: "any",
            status: "active",
            accommodationDetails: "No accommodation included (Day Trip)",
            guideAvailable: true,
            itinerary: [
              {
                day: "Day 1",
                meals: "Lunch",
                activities: [{ activityName: "Carthage Visit", description: "Guided tour of the ruins" }],
                accommodation: "N/A"
              }
            ]
          }
        ];
        await Trip.insertMany(fallbackTrips);
        console.log('Trips seeded successfully.');
      }
    }
  } catch (err) {
    console.error("------- DATABASE ERROR -------");
    console.error("Message:", err.message);
    if (err.stack) console.error("Stack:", err.stack);
    console.error("------------------------------");

    // If Atlas connection fails and we haven't tried memory DB yet, attempt fallback
    if (!useMemoryDb && !mongoServerInstance) {
      console.log("Attempting fallback to in-memory MongoDB...");
      try {
        mongoServerInstance = await MongoMemoryServer.create();
        const uri = mongoServerInstance.getUri();
        await mongoose.connect(uri, {});
        console.log("Connected to fallback in-memory MongoDB");
        return;
      } catch (fallbackErr) {
        console.error("Fallback failed:", fallbackErr.message);
      }
    }

    throw err; // Rethrow to be caught by server.js startServer
  }
};

module.exports = connectDB;
