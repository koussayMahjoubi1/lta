const mongoose = require('mongoose');
const Customer = require("../models/Customer");

// Create a new customer
exports.createCustomer = async (req, res) => {
    const {
        cin,
        name,
        phoneNumber,
        address,
        user,
    } = req.body;

    // Validate required fields

    if (!name) {
        return res.status(400).json({ message: "Name is required." });
    }
    if (!phoneNumber) {
        return res.status(400).json({ message: "Phone number is required." });
    }
    if (!address) {
        return res.status(400).json({ message: "Address is required." });
    }
    if (!user) {
        return res.status(400).json({ message: "User is required." });
    }

    try {
        const customer = new Customer({
            cin,
            name,
            phoneNumber,
            address,
            user,
        });

        console.time("Save Customer");
        await customer.save();
        console.timeEnd("Save Customer");

        res.status(201).json(customer);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get a customer by ID
exports.getCustomer = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id)
            .populate('user', 'name email');
        
        if (!customer) return res.status(404).json({ message: 'Customer not found' });
        res.status(200).json(customer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all customers
exports.getAllCustomers = async (req, res) => {
    try {
        const customers = await Customer.find()
            .populate('user', 'name email')
            .sort({ createdAt: -1 });
        
        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete a customer
exports.deleteCustomer = async (req, res) => {
    try {
        const customer = await Customer.findByIdAndDelete(req.params.id);
        if (!customer) return res.status(404).json({ message: "Customer not found" });

        res.status(200).json({ message: "Customer deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update a customer
exports.updateCustomer = async (req, res) => {
    try {
        // Prevent updating `user` field
        const { user, ...updatedData } = req.body;

        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            { $set: updatedData },
            { new: true, runValidators: true }
        ).populate('user', 'name email');

        if (!customer) return res.status(404).json({ message: "Customer not found" });

        res.status(200).json(customer);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get basic statistics
exports.getStats = async (req, res) => {
    try {
        const totalCustomers = await Customer.countDocuments();
        
        // Group customers by month of creation
        const customersByMonth = await Customer.aggregate([
            {
                $group: {
                    _id: { $month: "$createdAt" },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { "_id": 1 }
            }
        ]);

        // Group customers by user
        const customersByUser = await Customer.aggregate([
            {
                $group: {
                    _id: "$user",
                    count: { $sum: 1 }
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "userInfo"
                }
            },
            {
                $project: {
                    count: 1,
                    userName: { $arrayElemAt: ["$userInfo.name", 0] }
                }
            }
        ]);

        res.json({
            totalCustomers,
            customersByMonth,
            customersByUser
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Get customers by user ID
exports.getCustomersByUserId = async (req, res) => {
    try {
        const userId = req.params.userId;

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: "Invalid user ID" });
        }

        // Find all customers associated with the provided user ID
        const customers = await Customer.find({ user: userId })
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        if (customers.length === 0) {
            return res.status(404).json({ message: "No customers found for this user" });
        }

        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get statistics for a specific user
exports.getStatsByUserId = async (req, res) => {
    try {
        const userId = req.params.userId;

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({ message: "Invalid user ID" });
        }

        // Convert string to ObjectId for aggregation
        const userObjectId = new mongoose.Types.ObjectId(userId);

        // Aggregate statistics for the specified user
        const totalCustomers = await Customer.countDocuments({ user: userObjectId });

        const customersByMonth = await Customer.aggregate([
            { $match: { user: userObjectId } },
            {
                $group: {
                    _id: { $month: "$createdAt" },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { "_id": 1 }
            }
        ]);

        res.json({
            totalCustomers,
            customersByMonth
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Search customers by CIN or name
exports.searchCustomers = async (req, res) => {
    try {
        const { query } = req.query;
        
        if (!query) {
            return res.status(400).json({ message: "Search query is required" });
        }

        const customers = await Customer.find({
            $or: [
                { cin: { $regex: query, $options: 'i' } },
                { name: { $regex: query, $options: 'i' } },
                { phoneNumber: { $regex: query, $options: 'i' } }
            ]
        })
        .populate('user', 'name email')
        .sort({ createdAt: -1 });

        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};