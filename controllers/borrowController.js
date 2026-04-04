const Borrow = require('../models/Borrow');
const Book = require('../models/Book');

// Borrow book
exports.borrowBook = async (req, res) => {
  try {
    const { bookId, dueDate } = req.body;
    const userId = req.user._id;

    // Check if book exists
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if book has available copies
    if (book.availableCopies <= 0) {
      return res.status(400).json({ message: 'No available copies' });
    }

    // Check if user already borrowed this book
    const existingBorrow = await Borrow.findOne({
      user: userId,
      book: bookId,
      status: 'borrowed'
    });
    if (existingBorrow) {
      return res.status(400).json({ message: 'You already borrowed this book' });
    }

    // Create borrow record
    const borrow = await Borrow.create({
      user: userId,
      book: bookId,
      dueDate
    });

    // Update book available copies
    book.availableCopies -= 1;
    await book.save();

    res.status(201).json(borrow);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Return book
exports.returnBook = async (req, res) => {
  try {
    const { borrowId } = req.body;
    const userId = req.user._id;

    // Check if borrow record exists
    const borrow = await Borrow.findById(borrowId);
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    // Check if user is the one who borrowed the book
    if (borrow.user.toString() !== userId.toString()) {
      return res.status(401).json({ message: 'You can only return books you borrowed' });
    }

    // Check if book is already returned
    if (borrow.status === 'returned') {
      return res.status(400).json({ message: 'Book already returned' });
    }

    // Update borrow record
    borrow.status = 'returned';
    borrow.returnDate = new Date();
    await borrow.save();

    // Update book available copies
    const book = await Book.findById(borrow.book);
    book.availableCopies += 1;
    await book.save();

    res.json(borrow);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get user's borrow records
exports.getUserBorrows = async (req, res) => {
  try {
    const userId = req.user._id;
    const borrows = await Borrow.find({ user: userId }).populate('book');
    res.json(borrows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all borrow records (admin only)
exports.getAllBorrows = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const borrows = await Borrow.find().populate('user').populate('book');
    res.json(borrows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};