const express = require('express');
const router = express.Router();
const Omra = require('../models/Omra');
const { sendErrorResponse, sendSuccessResponse } = require('../utils/response'); // Utility functions for handling responses
const { handleMulterError } = require("../config/cloudinary");
const mongoose = require('mongoose');

router.post('/omras', handleMulterError("fileUrl", 1), async (req, res) => {
  try {
    const { title, date, capacity, price, duration } = req.body;

    // Check if a photo is uploaded
    // const photoUrl = req.file?.path; // Assuming the photo is uploaded and the path is available
    // if (!photoUrl) {
    //   return sendErrorResponse(res, "Photo upload is required", 400);
    // }

    // Validate required fields
    if (!title || !date || !capacity || !price || !duration) {
      return sendErrorResponse(res, "All fields are required", 400);
    }

    // Create a new Omra document
    const omra = new Omra({
      title,
      date,
      capacity,
      price,
      duration,
      // photo: photoUrl,
    });

    // Save the Omra to the database
    await omra.save();

    // Send a success response
    sendSuccessResponse(res, { message: "Omra created successfully", omra });
  } catch (error) {
    // Send an error response in case of failure
    sendErrorResponse(res, "Error creating Omra", 500, { error: error.message });
  }
});

// Read a single Omra by ID
router.get('/omras/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Validate the ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid ID format' });
    }

    console.log('Requested ID:', id); // Log the requested ID
console.log(id);
    // Find the Omra by ID
    const omra = await Omra.findById(id);
    
    // Check if the Omra was found
    if (!omra) {
      return res.status(404).json({ message: 'Omra not found' });
    }
    
    // Return the Omra data if found
    res.status(200).json(omra);
  } catch (error) {
    console.error(error); // Log the full error for debugging
    res.status(500).json({ error: error.message });
  }
});
router.get('/all', async (req, res) => {
  try {

    // Validate the ID format

    const omra = await Omra.find();
    
    // Check if the Omra was found
    if (!omra) {
      return res.status(404).json({ message: 'Omra not found' });
    }
    
    // Return the Omra data if found
    res.status(200).json(omra);
  } catch (error) {
    console.error(error); // Log the full error for debugging
    res.status(500).json({ error: error.message });
  }
});


router.put('/omras/:id', async (req, res) => {
  const { id } = req.params; // Extract the Omra ID from the route
  const updatedData = req.body; // Extract the updated data from the request body

  try {
    // Find and update the Omra
    const updatedOmra = await Omra.findByIdAndUpdate(
      id,
      { $set: updatedData }, // Fields to update
      { new: true, runValidators: true } // Return the updated document and validate inputs
    );

    if (!updatedOmra) {
      return res.status(404).json({ success: false, message: 'Omra not found' });
    }

    // Send success response
    res.status(200).json({ success: true, data: updatedOmra });
  } catch (error) {
    // Handle errors (e.g., invalid ID or validation failure)
    res.status(400).json({ success: false, message: error.message });
  }
});



// Delete an Omra
router.delete('/omras/:id', async (req, res) => {
  try {
    const omra = await Omra.findByIdAndDelete(req.params.id);
    if (!omra) return res.status(404).json({ message: 'Omra not found' });
    res.status(200).json({ message: 'Omra deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
