const Booking = require("../models/Booking");
const Trip = require("../models/Trip");

/**
 * Get statistically overview for the dashboard hero section
 */
exports.getOverview = async (req, res) => {
    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        // Monthly Revenue (from confirmed/completed bookings)
        const monthlyRevenueData = await Booking.aggregate([
            {
                $match: {
                    createdAt: { $gte: startOfMonth },
                    status: { $in: ['confirmed', 'completed'] }
                }
            },
            { $group: { _id: null, total: { $sum: "$totalPrice" } } }
        ]);
        const monthlyRevenue = monthlyRevenueData.length > 0 ? monthlyRevenueData[0].total : 0;

        // Key Metrics (Current month counts and changes)
        // For simplicity in this CRM, we'll return current totals and a mock change for now
        // or compare with last month if needed.
        const totalBookings = await Booking.countDocuments();
        const hotelBookings = await Booking.countDocuments({ serviceType: 'hotel' });

        res.status(200).json({
            status: "success",
            monthlyRevenue,
            keyMetrics: {
                totalBookings: {
                    current: totalBookings,
                    change: 12.5 // Mock change for UI aesthetic
                },
                hotelBookings: {
                    current: hotelBookings,
                    change: 8.2
                }
            }
        });
    } catch (error) {
        console.error("getOverview Error:", error);
        res.status(500).json({ status: "error", message: error.message });
    }
};

/**
 * Get total counts and recent activity breakdown
 */
exports.getTotalStats = async (req, res) => {
    try {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        // Total Counts
        const [
            totalBookings,
            totalHotelBookings,
            totalTrips,
            totalFlights,
            totalFerries,
            totalTransfers
        ] = await Promise.all([
            Booking.countDocuments(),
            Booking.countDocuments({ serviceType: 'hotel' }),
            Trip.countDocuments(),
            Booking.countDocuments({ serviceType: 'flight' }),
            Booking.countDocuments({ serviceType: 'ferry' }),
            Booking.countDocuments({ serviceType: 'transfer' })
        ]);

        // Recent Activity (last 30 days)
        const [
            newBookings,
            newHotelBookings,
            newTrips,
            newTransfers,
            newFerries,
            newFlights
        ] = await Promise.all([
            Booking.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
            Booking.countDocuments({ serviceType: 'hotel', createdAt: { $gte: thirtyDaysAgo } }),
            Trip.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
            Booking.countDocuments({ serviceType: 'transfer', createdAt: { $gte: thirtyDaysAgo } }),
            Booking.countDocuments({ serviceType: 'ferry', createdAt: { $gte: thirtyDaysAgo } }),
            Booking.countDocuments({ serviceType: 'flight', createdAt: { $gte: thirtyDaysAgo } })
        ]);

        res.status(200).json({
            status: "success",
            totalCounts: {
                totalBookings,
                totalHotelBookings,
                totalTrips,
                totalFlights,
                totalFerries,
                totalTransfers
            },
            recentActivity: {
                newBookings,
                newHotelBookings,
                newTrips,
                newTransfers,
                newFerries,
                newFlights
            },
            summary: {
                totalServices: 4, // Trips, Hotels, Flights, Transfers
                totalRequests: totalBookings + (totalTrips * 2) // Hypothetical logic for "requests"
            }
        });
    } catch (error) {
        console.error("getTotalStats Error:", error);
        res.status(500).json({ status: "error", message: error.message });
    }
};
