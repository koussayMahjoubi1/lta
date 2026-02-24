const express = require('express');
const router = express.Router();
const {
    addOmra,
    getOmras,
    addPerson,
    getOmraStats,
} = require('../controllers/omaraController');
const { protect } = require('../middlewares/authMiddleware');

// Omra Routes

// @route   POST /api/omra/add
// @desc    Add a new Omra
// @access  Private
router.post('/add', protect, addOmra);

// @route   GET /api/omra
// @desc    Get all Omras
// @access  Private
router.get('/', protect, getOmras);

// @route   POST /api/omra/:id/add-person
// @desc    Add a person to an Omra
// @access  Private
router.post('/:id/add-person', protect, addPerson);

// @route   GET /api/omra/:id/stats
// @desc    Get statistics for an Omra
// @access  Private
router.get('/:id/stats', protect, getOmraStats);

module.exports = router;
