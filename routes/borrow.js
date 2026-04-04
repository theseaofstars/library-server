const express = require('express');
const router = express.Router();
const borrowController = require('../controllers/borrowController');
const auth = require('../middleware/auth');

// Borrow book (protected route)
router.post('/borrow', auth, borrowController.borrowBook);

// Return book (protected route)
router.post('/return', auth, borrowController.returnBook);

// Get user's borrow records (protected route)
router.get('/user', auth, borrowController.getUserBorrows);

// Get all borrow records (admin only, protected route)
router.get('/all', auth, borrowController.getAllBorrows);

module.exports = router;