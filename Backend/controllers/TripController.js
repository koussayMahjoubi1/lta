const Trip = require('../models/Trip');

class TripController {
    /**
     * Get all active trips
     */
    async getAllTrips(req, res) {
        try {
            const trips = await Trip.find({ status: { $ne: 'archived' } }).sort({ createdAt: -1 });
            res.status(200).json({
                success: true,
                count: trips.length,
                data: trips
            });
        } catch (error) {
            console.error("Error fetching trips:", error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Get trips by type
     */
    async getTripsByType(req, res) {
        console.log(`getTripsByType called for type: ${req.params.type}`);
        try {
            const { type } = req.params;
            const query = { tripType: type.toLowerCase() };
            // If we want only active ones, keep it, but maybe be more lenient for debugging
            query.status = { $ne: 'archived' };

            const trips = await Trip.find(query).sort({ createdAt: -1 });
            console.log(`Found ${trips.length} trips for type: ${type}`);

            res.status(200).json({
                success: true,
                count: trips.length,
                data: trips
            });
        } catch (error) {
            console.error(`Error in getTripsByType for ${req.params.type}:`, error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Get a single trip by ID
     */
    async getTripById(req, res) {
        try {
            const trip = await Trip.findById(req.params.id);
            if (!trip) {
                return res.status(404).json({ success: false, message: "Trip not found" });
            }
            res.status(200).json({
                success: true,
                data: trip
            });
        } catch (error) {
            console.error(`Error fetching trip ${req.params.id}:`, error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Create a new trip (Tour Package)
     */
    async createTrip(req, res) {
        console.log("createTrip called. Body keys:", Object.keys(req.body));
        console.log("Files uploaded count:", req.files ? req.files.length : 0);
        try {
            const body = req.body;
            const tripData = { ...body };

            // Reconstruct images from Cloudinary (if uploaded via multer)
            if (req.files && req.files.length > 0) {
                tripData.images = req.files.map(file => file.path);
            }

            // Manually parse nested objects from FormData (itinerary[0][day], etc.)
            const itinerary = [];
            const includedServices = [];
            const excludedServices = [];
            const tripHighlights = [];

            Object.keys(body).forEach(key => {
                // Parse itinerary: itinerary[0][day], itinerary[0][meals], etc.
                const itineraryMatch = key.match(/^itinerary\[(\d+)\]\[(\w+)\]$/);
                if (itineraryMatch) {
                    const index = parseInt(itineraryMatch[1]);
                    const field = itineraryMatch[2];
                    if (!itinerary[index]) itinerary[index] = { activities: [] };
                    itinerary[index][field] = body[key];
                    return;
                }

                // Parse activities: itinerary[0][activities][0][activityName]
                const activityMatch = key.match(/^itinerary\[(\d+)\]\[activities\]\[(\d+)\]\[(\w+)\]$/);
                if (activityMatch) {
                    const dayIndex = parseInt(activityMatch[1]);
                    const activityIndex = parseInt(activityMatch[2]);
                    const field = activityMatch[3];
                    if (!itinerary[dayIndex]) itinerary[dayIndex] = { activities: [] };
                    if (!itinerary[dayIndex].activities[activityIndex]) {
                        itinerary[dayIndex].activities[activityIndex] = {};
                    }
                    itinerary[dayIndex].activities[activityIndex][field] = body[key];
                    return;
                }

                // Parse arrays: includedServices[0], etc.
                const arrayMatch = key.match(/^(\w+)\[(\d+)\]$/);
                if (arrayMatch) {
                    const field = arrayMatch[1];
                    const index = parseInt(arrayMatch[2]);
                    if (field === 'includedServices') includedServices[index] = body[key];
                    if (field === 'excludedServices') excludedServices[index] = body[key];
                    if (field === 'tripHighlights') tripHighlights[index] = body[key];
                }
            });

            if (itinerary.length > 0) tripData.itinerary = itinerary.filter(Boolean);
            if (includedServices.length > 0) tripData.includedServices = includedServices.filter(Boolean);
            if (excludedServices.length > 0) {
                tripData.excludedServices = excludedServices.filter(Boolean);
                tripData.notIncludedServices = tripData.excludedServices;
            }
            if (tripHighlights.length > 0) tripData.tripHighlights = tripHighlights.filter(Boolean);

            // Transform price to the array structure expected by the new model and dashboard
            if (body.price !== undefined) {
                tripData.price = [{
                    basePrice: Number(body.price),
                    discounts: Number(body.discounts || 0)
                }];
            }

            // Convert boolean fields
            tripData.mealsIncluded = body.mealsIncluded === 'true';
            tripData.guideAvailable = body.guideAvailable === 'true';

            const trip = await Trip.create(tripData);

            res.status(201).json({
                success: true,
                message: "Tour package created successfully",
                data: trip
            });
        } catch (error) {
            console.error("Error creating trip:", error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Update a trip by ID
     */
    async updateTrip(req, res) {
        const { id } = req.params;
        console.log(`updateTrip called for ID: ${id}. Body keys:`, Object.keys(req.body));
        try {
            const body = req.body;
            const tripData = { ...body };

            // Handle images if uploaded
            if (req.files && req.files.length > 0) {
                tripData.images = req.files.map(file => file.path);
            }

            // Manually parse nested objects from FormData (similar to createTrip)
            const itinerary = [];
            const includedServices = [];
            const excludedServices = [];
            const tripHighlights = [];

            Object.keys(body).forEach(key => {
                const itineraryMatch = key.match(/^itinerary\[(\d+)\]\[(\w+)\]$/);
                if (itineraryMatch) {
                    const index = parseInt(itineraryMatch[1]);
                    const field = itineraryMatch[2];
                    if (!itinerary[index]) itinerary[index] = { activities: [] };
                    itinerary[index][field] = body[key];
                    return;
                }

                const activityMatch = key.match(/^itinerary\[(\d+)\]\[activities\]\[(\d+)\]\[(\w+)\]$/);
                if (activityMatch) {
                    const dayIndex = parseInt(activityMatch[1]);
                    const activityIndex = parseInt(activityMatch[2]);
                    const field = activityMatch[3];
                    if (!itinerary[dayIndex]) itinerary[dayIndex] = { activities: [] };
                    if (!itinerary[dayIndex].activities[activityIndex]) {
                        itinerary[dayIndex].activities[activityIndex] = {};
                    }
                    itinerary[dayIndex].activities[activityIndex][field] = body[key];
                    return;
                }

                const arrayMatch = key.match(/^(\w+)\[(\d+)\]$/);
                if (arrayMatch) {
                    const field = arrayMatch[1];
                    const index = parseInt(arrayMatch[2]);
                    if (field === 'includedServices') includedServices[index] = body[key];
                    if (field === 'excludedServices') excludedServices[index] = body[key];
                    if (field === 'tripHighlights') tripHighlights[index] = body[key];
                }
            });

            if (itinerary.length > 0) tripData.itinerary = itinerary.filter(Boolean);
            if (includedServices.length > 0) tripData.includedServices = includedServices.filter(Boolean);
            if (excludedServices.length > 0) {
                tripData.excludedServices = excludedServices.filter(Boolean);
                tripData.notIncludedServices = tripData.excludedServices;
            }
            if (tripHighlights.length > 0) tripData.tripHighlights = tripHighlights.filter(Boolean);

            if (body.price !== undefined) {
                tripData.price = [{
                    basePrice: Number(body.price),
                    discounts: Number(body.discounts || 0)
                }];
            }

            if (body.mealsIncluded !== undefined) tripData.mealsIncluded = body.mealsIncluded === 'true';
            if (body.guideAvailable !== undefined) tripData.guideAvailable = body.guideAvailable === 'true';

            const updatedTrip = await Trip.findByIdAndUpdate(id, tripData, { new: true });

            if (!updatedTrip) {
                return res.status(404).json({ success: false, message: "Trip not found" });
            }

            res.status(200).json({
                success: true,
                message: "Tour package updated successfully",
                data: updatedTrip
            });
        } catch (error) {
            console.error("Error updating trip:", error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Delete a trip by ID
     */
    async deleteTrip(req, res) {
        const { id } = req.params;
        console.log(`deleteTrip called for ID: ${id}`);
        try {
            const deletedTrip = await Trip.findByIdAndDelete(id);
            if (!deletedTrip) {
                return res.status(404).json({ success: false, message: "Trip not found" });
            }
            res.status(200).json({
                success: true,
                message: "Tour package deleted successfully"
            });
        } catch (error) {
            console.error("Error deleting trip:", error);
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = new TripController();
