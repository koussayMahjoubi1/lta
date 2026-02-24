const mongoose = require("mongoose")
const OmraBooking = require("../models/omraBooking")
const Customer = require("../models/Customer")
const Kembyel = require("../models/Kembyela")

// Create a new booking
exports.createBooking = async (req, res) => {
  try {
    const { customerId, userId, typeOfService, initialPayment, totalPrice, note } = req.body

    // Validate required fields
    if (!customerId) {
      return res.status(400).json({ message: "Customer ID is required." })
    }
    if (!userId) {
      return res.status(400).json({ message: "User ID is required." })
    }
    if (!typeOfService) {
      return res.status(400).json({ message: "Type of service is required." })
    }
    if (!totalPrice) {
      return res.status(400).json({ message: "Total price is required." })
    }

    // Validate customer exists
    const customer = await Customer.findById(customerId)
    if (!customer) {
      return res.status(404).json({ message: "Customer not found." })
    }

    // Prepare payments array
    const payments = []

    // Add initial payment if provided
    if (initialPayment && initialPayment.amount && initialPayment.method) {
      // Validate traite ID if payment method is traite
      if (initialPayment.method === "traite") {
        if (!initialPayment.traiteId) {
          return res.status(400).json({ message: "Traite ID is required when payment method is traite." })
        }

        // Validate that the Kembyel (traite) exists
        const kembyel = await Kembyel.findById(initialPayment.traiteId)
        if (!kembyel) {
          return res.status(404).json({ message: "Kembyel (traite) not found." })
        }
      }

      // Validate initial payment doesn't exceed total price
      if (initialPayment.amount > totalPrice) {
        return res.status(400).json({ message: "Initial payment cannot exceed total price." })
      }

      payments.push({
        amount: initialPayment.amount,
        method: initialPayment.method,
        traiteId: initialPayment.traiteId,
        note: initialPayment.note,
        paymentDate: new Date(),
      })
    }

    const booking = new OmraBooking({
      customerId,
      userId,
      typeOfService,
      payments,
      totalPrice,
      note,
    })

    await booking.save()

    // Populate customer, user, and traite data before sending response
    await booking.populate([
      { path: "customerId", select: "cin name phoneNumber" },
      { path: "userId", select: "firstName lastName email" },
      { path: "payments.traiteId", select: "numero montant dateEcheance statut" },
    ])

    res.status(201).json(booking)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}

// Get all bookings
exports.getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, typeOfService, paymentStatus, userId } = req.query

    // Build filter object
    const filter = {}
    if (typeOfService) {
      filter.typeOfService = typeOfService
    }
    if (userId) {
      filter.userId = userId
    }

    const bookings = await OmraBooking.find(filter)
      .populate("customerId", "cin name phoneNumber address")
      .populate("userId", "firstName lastName email")
      .populate("payments.traiteId", "numero montant dateEcheance statut")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    // Filter by payment status if provided (since it's a virtual field)
    let filteredBookings = bookings
    if (paymentStatus) {
      filteredBookings = bookings.filter((booking) => booking.paymentStatus === paymentStatus)
    }

    const total = await OmraBooking.countDocuments(filter)

    res.status(200).json({
      bookings: filteredBookings,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get booking by ID
exports.getBooking = async (req, res) => {
  try {
    const booking = await OmraBooking.findById(req.params.id)
      .populate("customerId", "cin name phoneNumber address")
      .populate("userId", "firstName lastName email")
      .populate("payments.traiteId", "numero montant dateEcheance statut")

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" })
    }

    res.status(200).json(booking)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get bookings by user ID
exports.getBookingsByUserId = async (req, res) => {
  try {
    const { userId } = req.params

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" })
    }

    const bookings = await OmraBooking.find({ userId })
      .populate("customerId", "cin name phoneNumber address")
      .populate("userId", "firstName lastName email")
      .populate("payments.traiteId", "numero montant dateEcheance statut")
      .sort({ createdAt: -1 })

    if (bookings.length === 0) {
      return res.status(404).json({ message: "No bookings found for this user" })
    }

    res.status(200).json(bookings)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Update booking (excluding payments)
exports.updateBooking = async (req, res) => {
  try {
    const { customerId, userId, payments, ...updateData } = req.body

    // Prevent updating customer ID, user ID, and payments directly
    if (customerId) {
      return res.status(400).json({ message: "Customer ID cannot be updated." })
    }
    if (userId) {
      return res.status(400).json({ message: "User ID cannot be updated." })
    }
    if (payments) {
      return res.status(400).json({ message: "Use addPayment endpoint to add payments." })
    }

    const booking = await OmraBooking.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true },
    )
      .populate("customerId", "cin name phoneNumber address")
      .populate("userId", "firstName lastName email")
      .populate("payments.traiteId", "numero montant dateEcheance statut")

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" })
    }

    res.status(200).json(booking)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}

// Delete booking
exports.deleteBooking = async (req, res) => {
  try {
    const booking = await OmraBooking.findByIdAndDelete(req.params.id)

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" })
    }

    res.status(200).json({ message: "Booking deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get bookings by customer ID
exports.getBookingsByCustomer = async (req, res) => {
  try {
    const { customerId } = req.params

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customer ID" })
    }

    const bookings = await OmraBooking.find({ customerId })
      .populate("customerId", "cin name phoneNumber address")
      .populate("userId", "firstName lastName email")
      .populate("payments.traiteId", "numero montant dateEcheance statut")
      .sort({ createdAt: -1 })

    if (bookings.length === 0) {
      return res.status(404).json({ message: "No bookings found for this customer" })
    }

    res.status(200).json(bookings)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Add new payment to booking
exports.addPayment = async (req, res) => {
  try {
    const { amount, method, traiteId, note } = req.body

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Valid payment amount is required." })
    }

    if (!method) {
      return res.status(400).json({ message: "Payment method is required." })
    }

    // Validate traite ID if payment method is traite
    if (method === "traite") {
      if (!traiteId) {
        return res.status(400).json({ message: "Traite ID is required for traite payments." })
      }

      // Validate that the Kembyel (traite) exists
      const kembyel = await Kembyel.findById(traiteId)
      if (!kembyel) {
        return res.status(404).json({ message: "Kembyel (traite) not found." })
      }
    }

    const booking = await OmraBooking.findById(req.params.id)

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" })
    }

    // Check if payment doesn't exceed remaining amount
    if (amount > booking.remainingPayment) {
      return res.status(400).json({
        message: `Payment amount (${amount}) cannot exceed remaining payment of ${booking.remainingPayment}`,
      })
    }

    // Add new payment to the array
    const newPayment = {
      amount,
      method,
      traiteId,
      note,
      paymentDate: new Date(),
    }

    booking.payments.push(newPayment)
    await booking.save()

    await booking.populate([
      { path: "customerId", select: "cin name phoneNumber address" },
      { path: "userId", select: "firstName lastName email" },
      { path: "payments.traiteId", select: "numero montant dateEcheance statut" },
    ])

    res.status(200).json({
      message: "Payment added successfully",
      booking,
      newPayment: booking.payments[booking.payments.length - 1],
    })
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}

// Get payment history for a booking
exports.getPaymentHistory = async (req, res) => {
  try {
    const booking = await OmraBooking.findById(req.params.id)
      .populate("customerId", "cin name phoneNumber")
      .populate("userId", "firstName lastName email")
      .populate("payments.traiteId", "numero montant dateEcheance statut")

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" })
    }

    const paymentHistory = {
      bookingId: booking._id,
      customer: booking.customerId,
      totalPrice: booking.totalPrice,
      totalPaid: booking.totalPayments,
      remainingPayment: booking.remainingPayment,
      paymentStatus: booking.paymentStatus,
      payments: booking.payments.sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate)),
    }

    res.status(200).json(paymentHistory)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Update specific payment
exports.updatePayment = async (req, res) => {
  try {
    const { bookingId, paymentId } = req.params
    const { amount, method, traiteId, note } = req.body

    const booking = await OmraBooking.findById(bookingId)

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" })
    }

    const payment = booking.payments.id(paymentId)

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" })
    }

    // Update payment fields
    if (amount !== undefined) payment.amount = amount
    if (method !== undefined) payment.method = method
    if (traiteId !== undefined) payment.traiteId = traiteId
    if (note !== undefined) payment.note = note

    // Validate traite ID if method is traite
    if (payment.method === "traite") {
      if (!payment.traiteId) {
        return res.status(400).json({ message: "Traite ID is required for traite payments." })
      }

      // Validate that the Kembyel (traite) exists
      const kembyel = await Kembyel.findById(payment.traiteId)
      if (!kembyel) {
        return res.status(404).json({ message: "Kembyel (traite) not found." })
      }
    }

    // Calculate new total payments and validate
    const totalPayments = booking.payments.reduce((total, p) => total + p.amount, 0)

    if (totalPayments > booking.totalPrice) {
      return res.status(400).json({
        message: `Total payments (${totalPayments}) cannot exceed total price (${booking.totalPrice})`,
      })
    }

    await booking.save()

    await booking.populate([
      { path: "customerId", select: "cin name phoneNumber address" },
      { path: "userId", select: "firstName lastName email" },
      { path: "payments.traiteId", select: "numero montant dateEcheance statut" },
    ])

    res.status(200).json({
      message: "Payment updated successfully",
      booking,
      updatedPayment: payment,
    })
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}

// Delete specific payment
exports.deletePayment = async (req, res) => {
  try {
    const { bookingId, paymentId } = req.params

    const booking = await OmraBooking.findById(bookingId)

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" })
    }

    const payment = booking.payments.id(paymentId)

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" })
    }

    // Remove the payment
    booking.payments.pull(paymentId)
    await booking.save()

    await booking.populate([
      { path: "customerId", select: "cin name phoneNumber address" },
      { path: "userId", select: "firstName lastName email" },
      { path: "payments.traiteId", select: "numero montant dateEcheance statut" },
    ])

    res.status(200).json({
      message: "Payment deleted successfully",
      booking,
    })
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}

// Get bookings by Kembyel (traite) ID
exports.getBookingsByKembyel = async (req, res) => {
  try {
    const { kembyelId } = req.params

    if (!mongoose.Types.ObjectId.isValid(kembyelId)) {
      return res.status(400).json({ message: "Invalid Kembyel ID" })
    }

    const bookings = await OmraBooking.find({
      "payments.traiteId": kembyelId,
    })
      .populate("customerId", "cin name phoneNumber address")
      .populate("userId", "firstName lastName email")
      .populate("payments.traiteId", "numero montant dateEcheance statut")
      .sort({ createdAt: -1 })

    if (bookings.length === 0) {
      return res.status(404).json({ message: "No bookings found for this Kembyel" })
    }

    res.status(200).json(bookings)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get booking statistics
exports.getBookingStats = async (req, res) => {
  try {
    const totalBookings = await OmraBooking.countDocuments()

    // Revenue statistics
    const revenueStats = await OmraBooking.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalPrice" },
          totalPayments: { $sum: "$totalPayments" },
          totalRemainingPayments: { $sum: "$remainingPayment" },
        },
      },
    ])

    // Bookings by service type
    const bookingsByService = await OmraBooking.aggregate([
      {
        $group: {
          _id: "$typeOfService",
          count: { $sum: 1 },
          totalRevenue: { $sum: "$totalPrice" },
        },
      },
    ])

    // Payment method statistics
    const paymentMethodStats = await OmraBooking.aggregate([
      { $unwind: "$payments" },
      {
        $group: {
          _id: "$payments.method",
          count: { $sum: 1 },
          totalAmount: { $sum: "$payments.amount" },
        },
      },
    ])

    // Traite payments statistics
    const traiteStats = await OmraBooking.aggregate([
      { $unwind: "$payments" },
      { $match: { "payments.method": "traite" } },
      {
        $lookup: {
          from: "kembyels",
          localField: "payments.traiteId",
          foreignField: "_id",
          as: "traiteInfo",
        },
      },
      {
        $group: {
          _id: "$payments.traiteId",
          count: { $sum: 1 },
          totalAmount: { $sum: "$payments.amount" },
          traiteNumber: { $first: { $arrayElemAt: ["$traiteInfo.numero", 0] } },
        },
      },
    ])

    // Bookings by user
    const bookingsByUser = await OmraBooking.aggregate([
      {
        $group: {
          _id: "$userId",
          count: { $sum: 1 },
          totalRevenue: { $sum: "$totalPrice" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userInfo",
        },
      },
      {
        $project: {
          count: 1,
          totalRevenue: 1,
          userName: {
            $concat: [{ $arrayElemAt: ["$userInfo.firstName", 0] }, " ", { $arrayElemAt: ["$userInfo.lastName", 0] }],
          },
        },
      },
    ])

    // Monthly bookings
    const monthlyBookings = await OmraBooking.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
          revenue: { $sum: "$totalPrice" },
        },
      },
      {
        $sort: { "_id.year": -1, "_id.month": -1 },
      },
    ])

    res.json({
      totalBookings,
      revenue: revenueStats[0] || { totalRevenue: 0, totalPayments: 0, totalRemainingPayments: 0 },
      bookingsByService,
      paymentMethodStats,
      traiteStats,
      bookingsByUser,
      monthlyBookings,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get booking statistics by user
exports.getBookingStatsByUserId = async (req, res) => {
  try {
    const { userId } = req.params

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" })
    }

    const userObjectId = new mongoose.Types.ObjectId(userId)

    const totalBookings = await OmraBooking.countDocuments({ userId: userObjectId })

    // Revenue statistics for specific user
    const revenueStats = await OmraBooking.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalPrice" },
          totalPayments: { $sum: "$totalPayments" },
          totalRemainingPayments: { $sum: "$remainingPayment" },
        },
      },
    ])

    // Bookings by service type for specific user
    const bookingsByService = await OmraBooking.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: "$typeOfService",
          count: { $sum: 1 },
          totalRevenue: { $sum: "$totalPrice" },
        },
      },
    ])

    // Monthly bookings for specific user
    const monthlyBookings = await OmraBooking.aggregate([
      { $match: { userId: userObjectId } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
          revenue: { $sum: "$totalPrice" },
        },
      },
      {
        $sort: { "_id.year": -1, "_id.month": -1 },
      },
    ])

    res.json({
      totalBookings,
      revenue: revenueStats[0] || { totalRevenue: 0, totalPayments: 0, totalRemainingPayments: 0 },
      bookingsByService,
      monthlyBookings,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Search bookings
exports.searchBookings = async (req, res) => {
  try {
    const { query } = req.query

    if (!query) {
      return res.status(400).json({ message: "Search query is required" })
    }

    // First find customers matching the search query
    const customers = await Customer.find({
      $or: [
        { cin: { $regex: query, $options: "i" } },
        { name: { $regex: query, $options: "i" } },
        { phoneNumber: { $regex: query, $options: "i" } },
      ],
    }).select("_id")

    const customerIds = customers.map((customer) => customer._id)

    // Find bookings for these customers
    const bookings = await OmraBooking.find({
      customerId: { $in: customerIds },
    })
      .populate("customerId", "cin name phoneNumber address")
      .populate("userId", "firstName lastName email")
      .populate("payments.traiteId", "numero montant dateEcheance statut")
      .sort({ createdAt: -1 })

    res.status(200).json(bookings)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}
