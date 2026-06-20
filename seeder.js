const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User.js');
const Product = require('./models/Product.js');
const Order = require('./models/Order.js');
const bcrypt = require('bcryptjs');

dotenv.config();

const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password', // will be hashed in model pre-save
    isAdmin: true,
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password',
  },
];

const products = [
  {
    name: 'Premium Wireless Headphones',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
    description: 'High-quality wireless headphones with noise cancellation and 20-hour battery life. Experience immersive sound like never before.',
    brand: 'AudioTech',
    category: 'Electronics',
    price: 299.99,
    countInStock: 10,
  },
  {
    name: 'Minimalist Smartwatch',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
    description: 'Track your fitness, receive notifications, and look stylish with this premium minimalist smartwatch. Water-resistant up to 50m.',
    brand: 'TimeSync',
    category: 'Accessories',
    price: 199.99,
    countInStock: 15,
  },
  {
    name: 'Mechanical Keyboard Pro',
    image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&q=80',
    description: 'Elevate your typing experience with tactile switches, RGB backlighting, and a durable aluminum frame.',
    brand: 'KeyChronos',
    category: 'Electronics',
    price: 149.99,
    countInStock: 5,
  },
  {
    name: 'Ergonomic Desk Chair',
    image: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=800&q=80',
    description: 'Work in comfort all day. Features lumbar support, adjustable armrests, and breathable mesh material.',
    brand: 'ComfortPlus',
    category: 'Furniture',
    price: 399.99,
    countInStock: 8,
  }
];

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

const importData = async () => {
  try {
    await connectDB();
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    const createdUsers = await User.insertMany(users);
    const adminUser = createdUsers[0]._id;

    const sampleProducts = products.map((product) => {
      return { ...product, user: adminUser };
    });

    await Product.insertMany(sampleProducts);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

importData();
