const Kembyel = require("../models/Kembyela"); // Fixed import path
const Customer = require("../models/Customer");
const mongoose = require("mongoose");

// Create a new Kembyel record
exports.createKembyel = async (req, res) => {
  try {
    const { customer, payments = [], type, user, note } = req.body;
    
    // Validate required fields
    if (!customer) {
      return res.status(400).json({ message: "Customer reference is required" });
    }
    if (!type) {
      return res.status(400).json({ message: "Type is required" });
    }
    if (!user) {
      return res.status(400).json({ message: "User is required" });
    }
    if (!Array.isArray(payments) || payments.length === 0) {
      return res.status(400).json({ message: "At least one payment is required" });
    }

    // Validate customer exists
    const customerExists = await Customer.findById(customer);
    if (!customerExists) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // Validate payments array
    for (let i = 0; i < payments.length; i++) {
      const payment = payments[i];
      if (!payment || typeof payment !== 'object') {
        return res.status(400).json({ message: `Payment at index ${i} is invalid` });
      }
      if (!payment.amount || !payment.paymentDate) {
        return res.status(400).json({ message: `Payment at index ${i} must have amount and paymentDate` });
      }
      // Set default status if not provided
      if (!payment.status) {
        payment.status = "unpaid";
      }
    }
    
    const newKembyel = new Kembyel({
      customer,
      payments,
      type,
      user,
      note: note || ""
    });
    
    await newKembyel.save();
    
    // Populate after save
    const populatedKembyel = await Kembyel.findById(newKembyel._id)
      .populate('customer', 'cin name phoneNumber')
      .populate('user', 'name email');
    
    res.status(201).json(populatedKembyel);
  } catch (error) {
    console.error("Create Kembyel Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get all Kembyel records
exports.getAllKembyel = async (req, res) => {
  try {
    const { page = 1, limit = 10, type, status } = req.query;
    
    // Build filter
    const filter = {};
    if (type && ['physique', 'bank'].includes(type)) {
      filter.type = type;
    }
    
    const kembyels = await Kembyel.find(filter)
      .populate('customer', 'cin name phoneNumber address')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .lean(); // Use lean for better performance

    // Filter by payment status if provided
    let filteredKembyels = kembyels;
    if (status && ['paid', 'unpaid'].includes(status)) {
      filteredKembyels = kembyels.filter(kembyel => {
        // Ensure payments exists and is an array
        if (!kembyel.payments || !Array.isArray(kembyel.payments)) {
          return false;
        }
        return kembyel.payments.some(payment => 
          payment && payment.status === status
        );
      });
    }

    const total = await Kembyel.countDocuments(filter);

    res.status(200).json({
      kembyels: filteredKembyels,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error("Get All Kembyel Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get Kembyel record by ID
exports.getKembyelById = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Kembyel ID" });
    }

    const kembyel = await Kembyel.findById(id)
      .populate('customer', 'cin name phoneNumber address')
      .populate('user', 'name email');
    
    if (!kembyel) {
      return res.status(404).json({ message: "Kembyel record not found" });
    }
    
    res.status(200).json(kembyel);
  } catch (error) {
    console.error("Get Kembyel By ID Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get Kembyel records by user ID
exports.getKembyelByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10, type, status } = req.query;
    
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    // Build filter
    const filter = { user: userId };
    if (type && ['physique', 'bank'].includes(type)) {
      filter.type = type;
    }

    const kembyels = await Kembyel.find(filter)
      .populate('customer', 'cin name phoneNumber address')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    // Filter by payment status if provided
    let filteredKembyels = kembyels;
    if (status && ['paid', 'unpaid'].includes(status)) {
      filteredKembyels = kembyels.filter(kembyel => {
        if (!kembyel.payments || !Array.isArray(kembyel.payments)) {
          return false;
        }
        return kembyel.payments.some(payment => 
          payment && payment.status === status
        );
      });
    }

    const total = await Kembyel.countDocuments(filter);
    
    res.status(200).json({
      kembyels: filteredKembyels,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error("Get Kembyel By User ID Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get Kembyel records by customer ID (NEW FUNCTION)
exports.getKembyelByCustomerId = async (req, res) => {
  try {
    const { customerId } = req.params;
    const { page = 1, limit = 10, type, status } = req.query;
    
    if (!customerId || !mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({ message: "Invalid customer ID" });
    }

    // Verify customer exists
    const customerExists = await Customer.findById(customerId);
    if (!customerExists) {
      return res.status(404).json({ message: "Customer not found" });
    }

    // Build filter
    const filter = { customer: customerId };
    if (type && ['physique', 'bank'].includes(type)) {
      filter.type = type;
    }

    const kembyels = await Kembyel.find(filter)
      .populate('customer', 'cin name phoneNumber address')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    // Filter by payment status if provided
    let filteredKembyels = kembyels;
    if (status && ['paid', 'unpaid'].includes(status)) {
      filteredKembyels = kembyels.filter(kembyel => {
        if (!kembyel.payments || !Array.isArray(kembyel.payments)) {
          return false;
        }
        return kembyel.payments.some(payment => 
          payment && payment.status === status
        );
      });
    }

    const total = await Kembyel.countDocuments(filter);
    
    res.status(200).json({
      kembyels: filteredKembyels,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total,
      customer: customerExists
    });
  } catch (error) {
    console.error("Get Kembyel By Customer ID Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get Kembyel records by type
exports.getKembyelByType = async (req, res) => {
  try {
    const { type } = req.params;
    const { page = 1, limit = 10, status } = req.query;
    
    if (!type || !['physique', 'bank'].includes(type)) {
      return res.status(400).json({ message: "Invalid type. Must be 'physique' or 'bank'" });
    }

    const kembyels = await Kembyel.find({ type })
      .populate('customer', 'cin name phoneNumber address')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    // Filter by payment status if provided
    let filteredKembyels = kembyels;
    if (status && ['paid', 'unpaid'].includes(status)) {
      filteredKembyels = kembyels.filter(kembyel => {
        if (!kembyel.payments || !Array.isArray(kembyel.payments)) {
          return false;
        }
        return kembyel.payments.some(payment => 
          payment && payment.status === status
        );
      });
    }

    const total = await Kembyel.countDocuments({ type });
    
    res.status(200).json({
      kembyels: filteredKembyels,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error("Get Kembyel By Type Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Update payment status for a specific payment
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { id, paymentIndex } = req.params;
    const { status } = req.body;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Kembyel ID" });
    }

    if (!status || !["paid", "unpaid"].includes(status)) {
      return res.status(400).json({ message: "Invalid status. Must be 'paid' or 'unpaid'" });
    }

    const kembyel = await Kembyel.findById(id);
    if (!kembyel) {
      return res.status(404).json({ message: "Kembyel record not found" });
    }

    // Ensure payments array exists
    if (!kembyel.payments || !Array.isArray(kembyel.payments)) {
      return res.status(400).json({ message: "No payments found for this record" });
    }

    // Validate payment index
    const index = parseInt(paymentIndex);
    if (isNaN(index) || index < 0 || index >= kembyel.payments.length) {
      return res.status(404).json({ message: "Payment not found" });
    }

    // Update payment status
    kembyel.payments[index].status = status;
    await kembyel.save();

    // Populate and return
    const updatedKembyel = await Kembyel.findById(id)
      .populate('customer', 'cin name phoneNumber address')
      .populate('user', 'name email');

    res.status(200).json(updatedKembyel);
  } catch (error) {
    console.error("Update Payment Status Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Add new payment to existing Kembyel
exports.addPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, paymentDate, status = "unpaid" } = req.body;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Kembyel ID" });
    }

    if (!amount || !paymentDate) {
      return res.status(400).json({ message: "Amount and payment date are required" });
    }

    const kembyel = await Kembyel.findById(id);
    if (!kembyel) {
      return res.status(404).json({ message: "Kembyel record not found" });
    }

    // Initialize payments array if it doesn't exist
    if (!kembyel.payments) {
      kembyel.payments = [];
    }

    kembyel.payments.push({ 
      amount: parseFloat(amount), 
      paymentDate: new Date(paymentDate), 
      status 
    });
    
    await kembyel.save();

    // Populate and return
    const updatedKembyel = await Kembyel.findById(id)
      .populate('customer', 'cin name phoneNumber address')
      .populate('user', 'name email');

    res.status(200).json(updatedKembyel);
  } catch (error) {
    console.error("Add Payment Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Update a Kembyel record
exports.updateKembyel = async (req, res) => {
  try {
    const { id } = req.params;
    const { customer, ...updateData } = req.body;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Kembyel ID" });
    }

    // Prevent updating customer reference
    if (customer) {
      return res.status(400).json({ message: "Customer reference cannot be updated" });
    }

    const updatedKembyel = await Kembyel.findByIdAndUpdate(
      id, 
      { $set: updateData }, 
      { new: true, runValidators: true }
    )
    .populate('customer', 'cin name phoneNumber address')
    .populate('user', 'name email');

    if (!updatedKembyel) {
      return res.status(404).json({ message: "Kembyel record not found" });
    }

    res.status(200).json(updatedKembyel);
  } catch (error) {
    console.error("Update Kembyel Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Delete a Kembyel record
exports.deleteKembyel = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Kembyel ID" });
    }

    const deletedKembyel = await Kembyel.findByIdAndDelete(id);
    if (!deletedKembyel) {
      return res.status(404).json({ message: "Kembyel record not found" });
    }

    res.status(200).json({ message: "Kembyel record deleted successfully" });
  } catch (error) {
    console.error("Delete Kembyel Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get general statistics
exports.getStats = async (req, res) => {
  try {
    const totalRecords = await Kembyel.countDocuments();

    // Use more defensive aggregation pipelines
    const totalAmountCollected = await Kembyel.aggregate([
      { 
        $match: { 
          payments: { 
            $exists: true, 
            $type: "array", 
            $not: { $size: 0 } 
          } 
        } 
      },
      { $unwind: { path: "$payments", preserveNullAndEmptyArrays: false } },
      { $match: { "payments.status": "paid" } },
      { $group: { _id: null, total: { $sum: "$payments.amount" } } }
    ]);

    const totalPendingAmount = await Kembyel.aggregate([
      { 
        $match: { 
          payments: { 
            $exists: true, 
            $type: "array", 
            $not: { $size: 0 } 
          } 
        } 
      },
      { $unwind: { path: "$payments", preserveNullAndEmptyArrays: false } },
      { $match: { "payments.status": "unpaid" } },
      { $group: { _id: null, total: { $sum: "$payments.amount" } } }
    ]);

    const recordsByType = await Kembyel.aggregate([
      { $group: { _id: "$type", count: { $sum: 1 } } }
    ]);

    res.json({
      totalRecords,
      totalAmountCollected: totalAmountCollected[0]?.total || 0,
      totalPendingAmount: totalPendingAmount[0]?.total || 0,
      recordsByType
    });
  } catch (error) {
    console.error("Get Stats Error:", error);
    res.status(500).json({ error: "Server error", details: error.message });
  }
};

// Get statistics by user
exports.getKembyelStatsByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const userObjectId = new mongoose.Types.ObjectId(userId);
    const userRecords = await Kembyel.countDocuments({ user: userObjectId });
    
    if (userRecords === 0) {
      return res.status(404).json({ error: "No records found for this user." });
    }

    const totalAmountCollected = await Kembyel.aggregate([
      { $match: { user: userObjectId } },
      { 
        $match: { 
          payments: { 
            $exists: true, 
            $type: "array", 
            $not: { $size: 0 } 
          } 
        } 
      },
      { $unwind: { path: "$payments", preserveNullAndEmptyArrays: false } },
      { $match: { "payments.status": "paid" } },
      { $group: { _id: null, total: { $sum: "$payments.amount" } } }
    ]);

    const totalPendingAmount = await Kembyel.aggregate([
      { $match: { user: userObjectId } },
      { 
        $match: { 
          payments: { 
            $exists: true, 
            $type: "array", 
            $not: { $size: 0 } 
          } 
        } 
      },
      { $unwind: { path: "$payments", preserveNullAndEmptyArrays: false } },
      { $match: { "payments.status": "unpaid" } },
      { $group: { _id: null, total: { $sum: "$payments.amount" } } }
    ]);

    res.json({
      totalRecords: userRecords,
      totalAmountCollected: totalAmountCollected[0]?.total || 0,
      totalPendingAmount: totalPendingAmount[0]?.total || 0
    });
  } catch (error) {
    console.error("Get Stats By User Error:", error);
    res.status(500).json({ error: "Server error", details: error.message });
  }
};

// Search Kembyel records by customer info
exports.searchKembyel = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query || query.trim() === '') {
      return res.status(400).json({ message: "Search query is required" });
    }

    // Find customers matching the search query
    const customers = await Customer.find({
      $or: [
        { cin: { $regex: query.trim(), $options: 'i' } },
        { name: { $regex: query.trim(), $options: 'i' } },
        { phoneNumber: { $regex: query.trim(), $options: 'i' } }
      ]
    }).select('_id');

    if (!customers || customers.length === 0) {
      return res.status(200).json([]);
    }

    const customerIds = customers.map(customer => customer._id);

    // Find Kembyel records for these customers
    const kembyels = await Kembyel.find({
      customer: { $in: customerIds }
    })
    .populate('customer', 'cin name phoneNumber address')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

    res.status(200).json(kembyels);
  } catch (error) {
    console.error("Search Kembyel Error:", error);
    res.status(500).json({ error: error.message });
  }
};