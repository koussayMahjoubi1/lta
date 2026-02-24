const Omra = require('../models/Omara');

// @desc    Add a new Omra
// @route   POST /api/omra/add
// @access  Private
const addOmra = async (req, res) => {
    const { name, date } = req.body;

    try {
        const omra = await Omra.create({ name, date });
        res.status(201).json(omra);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all Omras
// @route   GET /api/omra
// @access  Private
const getOmras = async (req, res) => {
    try {
        const omras = await Omra.find();
        res.json(omras);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Add a person to an Omra
// @route   POST /api/omra/:id/add-person
// @access  Private
const addPerson = async (req, res) => {
    const { id } = req.params;
    const { name, cin, payment } = req.body;

    try {
        const omra = await Omra.findById(id);

        if (omra) {
            omra.people.push({ name, cin, payment });
            await omra.save();
            res.json(omra);
        } else {
            res.status(404).json({ message: 'Omra not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get Omra stats
// @route   GET /api/omra/:id/stats
// @access  Private
const getOmraStats = async (req, res) => {
    const { id } = req.params;

    try {
        const omra = await Omra.findById(id);

        if (omra) {
            const totalPeople = omra.people.length;
            const totalPayment = omra.people.reduce((acc, person) => acc + person.payment, 0);

            res.json({ totalPeople, totalPayment });
        } else {
            res.status(404).json({ message: 'Omra not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    addOmra,
    getOmras,
    addPerson,
    getOmraStats,
};
