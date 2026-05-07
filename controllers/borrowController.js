const Borrow = require('../models/Borrow');
const Book = require('../models/Book');

const mongoose = require('mongoose');

// Borrow book
exports.borrowBook = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { bookId, dueDate } = req.body;
    const userId = req.user._id;

    const [book, existingBorrow] = await Promise.all([
      Book.findById(bookId).session(session),
      Borrow.findOne({
        user: userId,
        book: bookId,
        status: 'borrowed'
      }).session(session)
    ]);

    if (!book) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.availableCopies <= 0) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'No available copies' });
    }

    if (existingBorrow) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'You already borrowed this book' });
    }

    const borrow = await Borrow.create([{
      user: userId,
      book: bookId,
      dueDate
    }], { session });

    await Book.findByIdAndUpdate(
      bookId,
      { $inc: { availableCopies: -1 } },
      { session, new: true }
    );

    await session.commitTransaction();
    res.status(201).json(borrow[0]);
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

// Return book
exports.returnBook = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { borrowId } = req.body;
    const userId = req.user._id;

    const borrow = await Borrow.findById(borrowId).session(session);

    if (!borrow) {
      await session.abortTransaction();
      return res.status(404).json({ message: 'Borrow record not found' });
    }

    if (borrow.user.toString() !== userId.toString()) {
      await session.abortTransaction();
      return res.status(401).json({ message: 'You can only return books you borrowed' });
    }

    if (borrow.status === 'returned') {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Book already returned' });
    }

    borrow.status = 'returned';
    borrow.returnDate = new Date();
    await borrow.save({ session });

    await Book.findByIdAndUpdate(
      borrow.book,
      { $inc: { availableCopies: 1 } },
      { session }
    );

    await session.commitTransaction();
    res.json(borrow);
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

// Get user's borrow records
exports.getUserBorrows = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status;

    const userId = req.user._id;
    const query = { user: userId };
    if (status) {
      query.status = status;
    }

    const [borrows, total] = await Promise.all([
      Borrow.find(query)
        .populate('book')
        .sort({ borrowDate: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Borrow.countDocuments(query)
    ]);

    res.json({
      borrows,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalBorrows: total,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all borrow records (admin only)
exports.getAllBorrows = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status;

    const query = status ? { status } : {};

    const [borrows, total] = await Promise.all([
      Borrow.find(query)
        .populate('user', 'name email')
        .populate('book', 'title author isbn')
        .sort({ borrowDate: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Borrow.countDocuments(query)
    ]);

    res.json({
      borrows,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalBorrows: total,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};