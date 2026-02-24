const Credit = require("../models/Credit");

// Create a new credit record
exports.createCredit = async (req, res) => {
  try {
    const { name, amount, userId, note } = req.body;
    const newCredit = new Credit({ name, amount, userId, note });
    await newCredit.save();
    res.status(201).json(newCredit);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all credit records for a specific user
exports.getCreditsByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const credits = await Credit.find({ userId });
    res.status(200).json(credits);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
exports.getCredits = async (req, res) => {
  try {
    const credits = await Credit.find();
    res.status(200).json(credits);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// Get a single credit record by ID
exports.getCreditById = async (req, res) => {
  try {
    const { id } = req.params;
    const credit = await Credit.findById(id);
    if (!credit) {
      return res.status(404).json({ message: "Credit record not found" });
    }
    res.status(200).json(credit);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update a credit record
exports.updateCredit = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, amount, userId, note } = req.body; // Destructure all fields including note
    const updatedCredit = await Credit.findByIdAndUpdate(id, { name, amount, userId, note }, {
      new: true, // Return the updated document
    });
    if (!updatedCredit) {
      return res.status(404).json({ message: "Credit record not found" });
    }
    res.status(200).json(updatedCredit);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete a credit record
exports.deleteCredit = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedCredit = await Credit.findByIdAndDelete(id);
    if (!deletedCredit) {
      return res.status(404).json({ message: "Credit record not found" });
    }
    res.status(200).json({ message: "Credit record deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

