const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

let users = [];
let books = [
  {
    _id: '1',
    title: '百年孤独',
    author: '加西亚·马尔克斯',
    isbn: '9787544718477',
    category: '小说',
    description: '《百年孤独》是魔幻现实主义文学的代表作，描写了布恩迪亚家族七代人的传奇故事。',
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
    totalCopies: 5,
    availableCopies: 5,
    viewCount: 0,
    downloadCount: 0,
    createdAt: new Date().toISOString()
  },
  {
    _id: '2',
    title: '1984',
    author: '乔治·奥威尔',
    isbn: '9787532753660',
    category: '小说',
    description: '《1984》是乔治·奥威尔的经典反乌托邦小说，描绘了一个极权主义社会。',
    coverImage: 'https://images.unsplash.com/photo-1589998059170-ae7bb26b835e?w=400',
    totalCopies: 3,
    availableCopies: 3,
    viewCount: 0,
    downloadCount: 0,
    createdAt: new Date().toISOString()
  },
  {
    _id: '3',
    title: '人类简史',
    author: '尤瓦尔·赫拉利',
    isbn: '9787508645160',
    category: '历史',
    description: '《人类简史》从认知革命、农业革命到科学革命，重新解读人类发展历程。',
    coverImage: 'https://images.unsplash.com/photo-1495446815901-017307b13518?w=400',
    totalCopies: 4,
    availableCopies: 4,
    viewCount: 0,
    downloadCount: 0,
    createdAt: new Date().toISOString()
  },
  {
    _id: '4',
    title: '时间简史',
    author: '史蒂芬·霍金',
    isbn: '9787535710659',
    category: '科学',
    description: '《时间简史》是霍金的科普著作，介绍了宇宙学的基础知识。',
    coverImage: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400',
    totalCopies: 2,
    availableCopies: 2,
    viewCount: 0,
    downloadCount: 0,
    createdAt: new Date().toISOString()
  },
  {
    _id: '5',
    title: '小王子',
    author: '安托万·德·圣-埃克苏佩里',
    isbn: '9787544708937',
    category: '童话',
    description: '《小王子》是一部充满哲理的童话，讲述了小王子的星际之旅。',
    coverImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400',
    totalCopies: 6,
    availableCopies: 6,
    viewCount: 0,
    downloadCount: 0,
    createdAt: new Date().toISOString()
  },
  {
    _id: '6',
    title: '活着',
    author: '余华',
    isbn: '9787506365437',
    category: '小说',
    description: '《活着》讲述了农村人福贵悲惨的人生遭遇，表达了对生命意义的思考。',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400',
    totalCopies: 4,
    availableCopies: 4,
    viewCount: 0,
    downloadCount: 0,
    createdAt: new Date().toISOString()
  }
];
let borrows = [];
let nextUserId = 1;
let nextBookId = 7;
let nextBorrowId = 1;

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

const authMiddleware = (req, res, next) => {
  try {
    const token = req.header('Authorization').replace('Bearer ', '');
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = users.find(u => u._id === decoded.id);
    
    if (!user) {
      throw new Error();
    }
    
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Please authenticate' });
  }
};

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const userExists = users.find(u => u.email === email);
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = {
      _id: nextUserId.toString(),
      name,
      email,
      password: hashedPassword,
      role: 'user',
      createdAt: new Date().toISOString()
    };
    
    users.push(user);
    nextUserId++;
    
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }
    
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/auth/profile', authMiddleware, (req, res) => {
  try {
    res.json({
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/books', (req, res) => {
  try {
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/books/:id', (req, res) => {
  try {
    const book = books.find(b => b._id === req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    book.viewCount = (book.viewCount || 0) + 1;
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/books', authMiddleware, (req, res) => {
  try {
    const { title, author, isbn, category, description, coverImage, totalCopies } = req.body;
    
    const bookExists = books.find(b => b.isbn === isbn);
    if (bookExists) {
      return res.status(400).json({ message: 'Book with this ISBN already exists' });
    }
    
    const book = {
      _id: nextBookId.toString(),
      title,
      author,
      isbn,
      category,
      description,
      coverImage,
      totalCopies,
      availableCopies: totalCopies,
      createdAt: new Date().toISOString()
    };
    
    books.push(book);
    nextBookId++;
    
    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/books/search', (req, res) => {
  try {
    const { keyword, category } = req.query;
    let result = [...books];
    
    if (keyword) {
      const keywordLower = keyword.toLowerCase();
      result = result.filter(b => 
        b.title.toLowerCase().includes(keywordLower) ||
        b.author.toLowerCase().includes(keywordLower) ||
        b.isbn.toLowerCase().includes(keywordLower)
      );
    }
    
    if (category) {
      result = result.filter(b => b.category === category);
    }
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/borrow/borrow', authMiddleware, (req, res) => {
  try {
    const { bookId, dueDate } = req.body;
    const userId = req.user._id;
    
    const book = books.find(b => b._id === bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    if (book.availableCopies <= 0) {
      return res.status(400).json({ message: 'No available copies' });
    }
    
    const existingBorrow = borrows.find(b => 
      b.user === userId && 
      b.book === bookId && 
      b.status === 'borrowed'
    );
    if (existingBorrow) {
      return res.status(400).json({ message: 'You already borrowed this book' });
    }
    
    const borrow = {
      _id: nextBorrowId.toString(),
      user: userId,
      book: bookId,
      borrowDate: new Date().toISOString(),
      dueDate,
      status: 'borrowed'
    };
    
    borrows.push(borrow);
    nextBorrowId++;
    
    book.availableCopies--;
    
    res.status(201).json(borrow);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/borrow/return', authMiddleware, (req, res) => {
  try {
    const { borrowId } = req.body;
    const userId = req.user._id;
    
    const borrow = borrows.find(b => b._id === borrowId);
    if (!borrow) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }
    
    if (borrow.user !== userId) {
      return res.status(401).json({ message: 'You can only return books you borrowed' });
    }
    
    if (borrow.status === 'returned') {
      return res.status(400).json({ message: 'Book already returned' });
    }
    
    borrow.status = 'returned';
    borrow.returnDate = new Date().toISOString();
    
    const book = books.find(b => b._id === borrow.book);
    if (book) {
      book.availableCopies++;
    }
    
    res.json(borrow);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/borrow/user', authMiddleware, (req, res) => {
  try {
    const userId = req.user._id;
    const userBorrows = borrows
      .filter(b => b.user === userId)
      .map(b => ({
        ...b,
        book: books.find(book => book._id === b.book)
      }));
    res.json(userBorrows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/borrow/all', authMiddleware, (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const allBorrows = borrows.map(b => ({
      ...b,
      user: users.find(u => u._id === b.user),
      book: books.find(book => book._id === b.book)
    }));
    
    res.json(allBorrows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post('/api/books/:id/download', (req, res) => {
  try {
    const book = books.find(b => b._id === req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    book.downloadCount = (book.downloadCount || 0) + 1;
    const bookData = JSON.stringify(book, null, 2);
    const filename = `book_${book._id}.json`;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(bookData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/statistics', (req, res) => {
  try {
    const totalBooks = books.length;
    const totalCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);
    const availableCopies = books.reduce((sum, b) => sum + b.availableCopies, 0);
    const totalViews = books.reduce((sum, b) => sum + (b.viewCount || 0), 0);
    const totalDownloads = books.reduce((sum, b) => sum + (b.downloadCount || 0), 0);
    const totalBorrows = borrows.length;
    const activeBorrows = borrows.filter(b => b.status === 'borrowed').length;
    
    const categoryStats = {};
    books.forEach(book => {
      if (!categoryStats[book.category]) {
        categoryStats[book.category] = {
          count: 0,
          totalViews: 0,
          totalDownloads: 0
        };
      }
      categoryStats[book.category].count++;
      categoryStats[book.category].totalViews += book.viewCount || 0;
      categoryStats[book.category].totalDownloads += book.downloadCount || 0;
    });
    
    const popularBooks = [...books]
      .sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
      .slice(0, 5)
      .map(b => ({
        _id: b._id,
        title: b.title,
        author: b.author,
        viewCount: b.viewCount || 0,
        downloadCount: b.downloadCount || 0
      }));
    
    res.json({
      overview: {
        totalBooks,
        totalCopies,
        availableCopies,
        borrowedCopies: totalCopies - availableCopies,
        totalViews,
        totalDownloads,
        totalBorrows,
        activeBorrows
      },
      categoryStats,
      popularBooks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/export/books', (req, res) => {
  try {
    const format = req.query.format || 'json';
    const data = books.map(b => ({
      id: b._id,
      title: b.title,
      author: b.author,
      isbn: b.isbn,
      category: b.category,
      description: b.description,
      totalCopies: b.totalCopies,
      availableCopies: b.availableCopies,
      viewCount: b.viewCount || 0,
      downloadCount: b.downloadCount || 0,
      createdAt: b.createdAt
    }));
    
    if (format === 'csv') {
      const csvHeader = 'ID,标题,作者,ISBN,分类,总副本数,可用副本数,阅读量,下载量,创建时间\n';
      const csvData = data.map(b => 
        `${b.id},"${b.title}","${b.author}",${b.isbn},"${b.category}",${b.totalCopies},${b.availableCopies},${b.viewCount},${b.downloadCount},${b.createdAt}`
      ).join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="books_export.csv"');
      res.send('\uFEFF' + csvHeader + csvData);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename="books_export.json"');
      res.json(data);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/export/borrows', authMiddleware, (req, res) => {
  try {
    const format = req.query.format || 'json';
    let data = borrows;
    
    if (req.user.role !== 'admin') {
      data = borrows.filter(b => b.user === req.user._id);
    }
    
    const exportData = data.map(b => ({
      id: b._id,
      userId: b.user,
      userName: users.find(u => u._id === b.user)?.name || 'Unknown',
      bookId: b.book,
      bookTitle: books.find(book => book._id === b.book)?.title || 'Unknown',
      borrowDate: b.borrowDate,
      dueDate: b.dueDate,
      returnDate: b.returnDate || '',
      status: b.status
    }));
    
    if (format === 'csv') {
      const csvHeader = 'ID,用户ID,用户名,图书ID,图书名称,借阅日期,到期日期,归还日期,状态\n';
      const csvData = exportData.map(b => 
        `${b.id},${b.userId},"${b.userName}",${b.bookId},"${b.bookTitle}",${b.borrowDate},${b.dueDate},${b.returnDate},${b.status}`
      ).join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="borrows_export.csv"');
      res.send('\uFEFF' + csvHeader + csvData);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename="borrows_export.json"');
      res.json(exportData);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/', (req, res) => {
  res.json({ message: 'Library API is running' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT} (in-memory storage)`);
  console.log(`Also accessible at http://localhost:${PORT}`);
});
