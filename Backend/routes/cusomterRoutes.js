const express = require('express');
const router = express.Router();
const {
  createCustomer,
  getCustomer,
  getAllCustomers,
  deleteCustomer,
  updateCustomer,
  getStats,
  getStatsByUserId,  // Changed from getStatsByUser
  getCustomersByUserId,
  searchCustomers    // Added this if you want search functionality
} = require('../controllers/CustomerController');
const authenticate = require("../middlewares/authMiddleware");

// Routes
router.get('/', getAllCustomers); // Get all customers
router.post('/', createCustomer); // Create a new customer (changed from '/customers')
router.get('/stats', getStats); // Get general statistics
router.get('/search', searchCustomers); // Search customers (optional)
router.get('/stats/user/:userId', getStatsByUserId); // Get stats by user ID
router.get('/user/:userId', getCustomersByUserId); // Get customers by user ID
router.get('/:id', getCustomer); // Get a customer by ID
router.put('/:id', updateCustomer); // Update a customer
router.delete('/:id', deleteCustomer); // Delete a customer

module.exports = router;