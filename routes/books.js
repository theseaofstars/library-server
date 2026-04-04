const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const auth = require('../middleware/auth');

// Get all books
router.get('/', bookController.getBooks);

// Get book by ID
router.get('/:id', bookController.getBookById);

// Create book (protected route)
router.post('/', auth, bookController.createBook);

// Update book (protected route)
router.put('/:id', auth, bookController.updateBook);

// Delete book (protected route)
router.delete('/:id', auth, bookController.deleteBook);

// Search books
router.get('/search', bookController.searchBooks);

module.exports = router;