const Book = require('../models/Book');

// Get all books
exports.getBooks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    const [books, total] = await Promise.all([
      Book.find()
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean(),
      Book.countDocuments()
    ]);

    res.json({
      books,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalBooks: total,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get book by ID
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).lean();
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create book
exports.createBook = async (req, res) => {
  try {
    const { title, author, isbn, category, description, coverImage, totalCopies } = req.body;

    const bookExists = await Book.findOne({ isbn }).select('_id');
    if (bookExists) {
      return res.status(400).json({ message: 'Book with this ISBN already exists' });
    }

    const book = await Book.create({
      title,
      author,
      isbn,
      category,
      description,
      coverImage,
      totalCopies,
      availableCopies: totalCopies
    });

    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update book
exports.updateBook = async (req, res) => {
  try {
    const { title, author, isbn, category, description, coverImage, totalCopies } = req.body;

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (isbn && isbn !== book.isbn) {
      const bookExists = await Book.findOne({ isbn }).select('_id');
      if (bookExists) {
        return res.status(400).json({ message: 'Book with this ISBN already exists' });
      }
    }

    const updateData = {
      ...(title && { title }),
      ...(author && { author }),
      ...(isbn && { isbn }),
      ...(category && { category }),
      ...(description !== undefined && { description }),
      ...(coverImage !== undefined && { coverImage }),
    };

    if (totalCopies !== undefined) {
      updateData.availableCopies = Math.min(totalCopies, book.availableCopies + (totalCopies - book.totalCopies));
      updateData.totalCopies = totalCopies;
    }

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).lean();

    res.json(updatedBook);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete book
exports.deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id).select('_id');
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Search books
exports.searchBooks = async (req, res) => {
  try {
    const { keyword, category, available } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    let query = {};

    if (keyword) {
      query.$text = { $search: keyword };
    }

    if (category) {
      query.category = category;
    }

    if (available !== undefined) {
      query.availableCopies = available === 'true' ? { $gt: 0 } : 0;
    }

    const [books, total] = await Promise.all([
      Book.find(query)
        .sort(keyword ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Book.countDocuments(query)
    ]);

    res.json({
      books,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalBooks: total,
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};