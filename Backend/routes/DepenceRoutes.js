const express = require('express');
const router = express.Router();
const Dependence = require('../models/Depences');

// Create a new dependence
router.post('/:user', async (req, res) => {
  try {
    const { user } = req.params;
    const { title, description, totalAmount, status } = req.body;
    const dependence = new Dependence({ title, description, totalAmount, status, user });
    await dependence.save();
    res.status(201).json(dependence);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get all dependences for a specific user (by user ID in params)
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const dependences = await Dependence.find({ user: userId }).populate('user');
    res.json(dependences);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all dependences
router.get('/', async (req, res) => {
  try {
    const dependences = await Dependence.find().populate('user');
    res.json(dependences);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a single dependence by ID
router.get('/:id', async (req, res) => {
  try {
    const dependence = await Dependence.findById(req.params.id).populate('user');
    if (!dependence) {
      return res.status(404).json({ message: 'Dependence not found' });
    }
    res.json(dependence);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update a dependence
router.put('/:id', async (req, res) => {
  try {
    const { title, description, totalAmount, status, user } = req.body;
    const dependence = await Dependence.findByIdAndUpdate(
      req.params.id,
      { title, description, totalAmount, status, user },
      { new: true }
    );
    if (!dependence) {
      return res.status(404).json({ message: 'Dependence not found' });
    }
    res.json(dependence);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a dependence
router.delete('/:id', async (req, res) => {
  try {
    const dependence = await Dependence.findByIdAndDelete(req.params.id);
    if (!dependence) {
      return res.status(404).json({ message: 'Dependence not found' });
    }
    res.json({ message: 'Dependence deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;