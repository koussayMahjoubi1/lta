const express = require('express');
const router = express.Router();

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'))
router.use('/omrabooking', require('./omrabooking'));
router.use('/customer', require('./cusomterRoutes'));
router.use('/kembyel', require('./kembyelRoutes'));
router.use('/credit', require('./CridtsRoutes'));
router.use('/stats', require('./StatsRouter'));
router.use('/depence', require('./DepenceRoutes'));

router.use('/omra', require('./omraRoutes'));

// External/Missing routes for frontend compatibility
router.use('/', require('./externalRoutes'));

// Add more routes as needed
module.exports = router;
