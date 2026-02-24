const Booking = require('../models/Booking');

class BookingController {
    /**
     * Create a new booking and persist to DB
     */
    createBooking = async (req, res) => {
        try {
            const body = req.body;

            // Generate booking reference with BK-S- prefix (required by track route)
            const suffix = Math.random().toString(36).substring(2, 7).toUpperCase();
            const bookingReference = `BK-S-${suffix}`;

            // Handle nested contactInfo from flight/ferry pages or flat structure
            const contact = body.contactInfo || body.customer || body.user || body;

            // Detect service type from path if not provided
            let serviceType = body.serviceType;
            if (!serviceType) {
                if (req.path.includes('flight')) serviceType = 'flight';
                else if (req.path.includes('ferry')) serviceType = 'ferry';
                else if (req.path.includes('transfer')) serviceType = 'transfer';
                else serviceType = 'trip';
            }

            // Calculate traveller counts if not provided but travellers array exists
            let adults = body.adults;
            let children = body.children;
            if (body.travellers && Array.isArray(body.travellers)) {
                if (adults === undefined) {
                    adults = body.travellers.filter(t => t.type === 'adult' || t.type === 'senior').length;
                }
                if (children === undefined) {
                    children = body.travellers.filter(t => t.type === 'child' || t.type.includes('infant')).length;
                }
            }

            const booking = await Booking.create({
                bookingReference,
                serviceType: serviceType,
                serviceId: body.serviceId || '',
                serviceName: body.serviceName || body.crossingType || 'Booking',
                serviceImage: body.serviceImage || '',
                user: {
                    firstName: contact.forename || contact.firstName || body.firstName || 'Guest',
                    lastName: contact.name || contact.lastName || body.lastName || '',
                    email: contact.email || body.email || '',
                    phone: contact.telephone || contact.phone || body.phone || '',
                    nationality: contact.nationality || '',
                },
                adults: adults || 1,
                children: children || 0,
                startDate: body.startDate || body.departureDate ? new Date(body.startDate || body.departureDate) : null,
                endDate: body.endDate || body.arrivalDate ? new Date(body.endDate || body.arrivalDate) : null,
                specialRequests: body.specialRequests || body.observations || '',
                price: body.price || 0,
                childPrice: body.childPrice || 0,
                tax: body.tax || 0,
                totalPrice: body.totalAmount || body.totalPrice || body.price || 0,
                currency: body.currency || 'TND',
                status: 'confirmed',
                // Payment fields
                paymentStatus: body.paymentStatus || 'unpaid',
                paidAmount: body.paidAmount || 0,
                remainingAmount: (body.totalAmount || body.totalPrice || body.price || 0) - (body.paidAmount || 0),
                // Save new fields
                departurePort: body.departurePort || '',
                arrivalPort: body.arrivalPort || '',
                crossingType: body.crossingType || '',
                cabinType: body.cabinType || '',
                vehicleType: body.vehicleType || '',
                airline: body.airline || body.airLine || '',
                class: body.class || '',
                travellers: body.travellers || [],
                // Save transfer fields
                pickupAddress: body.pickupAddress || '',
                dropoffAddress: body.dropoffAddress || '',
                preferredDate: body.preferredDate ? new Date(body.preferredDate) : null,
                transferType: body.transferType || '',
                region: body.region || '',
                tripType: body.tripType || '',
            });

            console.log(`Booking created [${serviceType}]:`, bookingReference);
            res.status(201).json({
                success: true,
                data: this.formatBookingForAdmin(booking),
            });
        } catch (error) {
            console.error('Error creating booking:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Helper to format booking for frontend compatibility (aliases fields)
     */
    formatBookingForAdmin = (booking) => {
        const b = booking.toObject ? booking.toObject() : booking;
        // Alias user to contactInfo for admin UI compatibility
        b.contactInfo = {
            forename: b.user?.firstName || '',
            name: b.user?.lastName || '',
            email: b.user?.email || '',
            telephone: b.user?.phone || '',
        };
        // Alias user to customer for ServiceBookingsPage compatibility
        b.customer = {
            firstName: b.user?.firstName || '',
            lastName: b.user?.lastName || '',
            email: b.user?.email || '',
            phone: b.user?.phone || '',
            nationality: b.user?.nationality || '',
        };
        // Alias dates
        if (!b.departureDate) b.departureDate = b.startDate;
        if (!b.returnDate) b.returnDate = b.endDate;
        if (!b.airLine) b.airLine = b.airline;

        // Ensure travellers is always an array
        if (!b.travellers) b.travellers = [];

        // Alias observations to specialRequests or vice versa
        if (!b.observations) b.observations = b.specialRequests || '';
        if (!b.specialRequests) b.specialRequests = b.observations;

        // Ensure transfer fields are present for admin UI
        if (!b.firstName) b.firstName = b.user?.firstName || '';
        if (!b.lastName) b.lastName = b.user?.lastName || '';
        if (!b.email) b.email = b.user?.email || '';
        if (!b.phone) b.phone = b.user?.phone || '';

        // Alias amount fields for ServiceBookingsPage
        b.totalAmount = b.totalPrice || b.price || 0;
        if (b.paidAmount === undefined) b.paidAmount = 0;
        if (b.remainingAmount === undefined) b.remainingAmount = b.totalAmount - b.paidAmount;

        return b;
    }

    /**
     * Get all bookings (admin)
     */
    getAllBookings = async (req, res) => {
        try {
            const bookings = await Booking.find().sort({ createdAt: -1 });
            const formatted = bookings.map(b => this.formatBookingForAdmin(b));
            res.status(200).json({ success: true, count: formatted.length, data: formatted });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Get bookings filtered by service type
     */
    getBookingsByServiceType = (type) => {
        return async (req, res) => {
            try {
                const bookings = await Booking.find({ serviceType: type }).sort({ createdAt: -1 });
                const formatted = bookings.map(b => this.formatBookingForAdmin(b));
                res.status(200).json({ success: true, count: formatted.length, data: formatted });
            } catch (error) {
                res.status(500).json({ success: false, message: error.message });
            }
        };
    }

    /**
     * Find a booking by reference code
     */
    getByReference = async (req, res) => {
        try {
            const { ref } = req.params;
            const booking = await Booking.findOne({ bookingReference: ref });

            if (!booking) {
                return res.status(404).json({ success: false, message: 'Booking not found' });
            }

            res.status(200).json({ success: true, data: this.formatBookingForAdmin(booking) });
        } catch (error) {
            console.error('Error fetching booking by ref:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Get booking by ID
     */
    getById = async (req, res) => {
        try {
            const { id } = req.params;
            const booking = await Booking.findById(id);

            if (!booking) {
                return res.status(404).json({ success: false, message: 'Booking not found' });
            }

            res.status(200).json({ success: true, data: this.formatBookingForAdmin(booking) });
        } catch (error) {
            console.error('Error fetching booking by ID:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Update booking status or details
     */
    updateBooking = async (req, res) => {
        try {
            const { id } = req.params;
            const body = req.body;

            const booking = await Booking.findByIdAndUpdate(id, body, { new: true });

            if (!booking) {
                return res.status(404).json({ success: false, message: 'Booking not found' });
            }

            res.status(200).json({ success: true, data: this.formatBookingForAdmin(booking) });
        } catch (error) {
            console.error('Error updating booking:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Delete a booking
     */
    deleteBooking = async (req, res) => {
        try {
            const { id } = req.params;
            const result = await Booking.findByIdAndDelete(id);

            if (!result) {
                return res.status(404).json({ success: false, message: 'Booking not found' });
            }

            res.status(200).json({ success: true, message: 'Booking deleted successfully' });
        } catch (error) {
            console.error('Error deleting booking:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = new BookingController();
