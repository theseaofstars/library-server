const mongoose = require('mongoose');
const Book = require('./models/Book');
require('dotenv').config();

const books = [
  {
    title: '百年孤独',
    author: '加西亚·马尔克斯',
    isbn: '9787544718477',
    category: '小说',
    description: '《百年孤独》是魔幻现实主义文学的代表作，描写了布恩迪亚家族七代人的传奇故事。',
    coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
    totalCopies: 5,
    availableCopies: 5
  },
  {
    title: '1984',
    author: '乔治·奥威尔',
    isbn: '9787532753660',
    category: '小说',
    description: '《1984》是乔治·奥威尔的经典反乌托邦小说，描绘了一个极权主义社会。',
    coverImage: 'https://images.unsplash.com/photo-1589998059170-ae7bb26b835e?w=400',
    totalCopies: 3,
    availableCopies: 3
  },
  {
    title: '人类简史',
    author: '尤瓦尔·赫拉利',
    isbn: '9787508645160',
    category: '历史',
    description: '《人类简史》从认知革命、农业革命到科学革命，重新解读人类发展历程。',
    coverImage: 'https://images.unsplash.com/photo-1495446815901-017307b13518?w=400',
    totalCopies: 4,
    availableCopies: 4
  },
  {
    title: '时间简史',
    author: '史蒂芬·霍金',
    isbn: '9787535710659',
    category: '科学',
    description: '《时间简史》是霍金的科普著作，介绍了宇宙学的基础知识。',
    coverImage: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400',
    totalCopies: 2,
    availableCopies: 2
  },
  {
    title: '小王子',
    author: '安托万·德·圣-埃克苏佩里',
    isbn: '9787544708937',
    category: '童话',
    description: '《小王子》是一部充满哲理的童话，讲述了小王子的星际之旅。',
    coverImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400',
    totalCopies: 6,
    availableCopies: 6
  },
  {
    title: '活着',
    author: '余华',
    isbn: '9787506365437',
    category: '小说',
    description: '《活着》讲述了农村人福贵悲惨的人生遭遇，表达了对生命意义的思考。',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400',
    totalCopies: 4,
    availableCopies: 4
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('Connected to MongoDB');
    
    await Book.deleteMany({});
    console.log('Cleared existing books');
    
    const createdBooks = await Book.insertMany(books);
    console.log('Created books:', createdBooks.map(b => b.title));
    
    console.log('Database seeded successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
