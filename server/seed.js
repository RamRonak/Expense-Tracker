/**
 * Seed script – populates local MongoDB with demo data
 * Run from inside the /server folder:
 *   node seed.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Category = require('./models/Category');
const Transaction = require('./models/Transaction');

const DEFAULT_CATEGORIES = [
  { name: 'Food & Dining',   icon: '🍔', type: 'expense', isDefault: true },
  { name: 'Transport',       icon: '🚗', type: 'expense', isDefault: true },
  { name: 'Shopping',        icon: '🛒', type: 'expense', isDefault: true },
  { name: 'Entertainment',   icon: '🎬', type: 'expense', isDefault: true },
  { name: 'Health',          icon: '💊', type: 'expense', isDefault: true },
  { name: 'Utilities',       icon: '💡', type: 'expense', isDefault: true },
  { name: 'Rent',            icon: '🏠', type: 'expense', isDefault: true },
  { name: 'Education',       icon: '📚', type: 'expense', isDefault: true },
  { name: 'Salary',          icon: '💼', type: 'income',  isDefault: true },
  { name: 'Freelance',       icon: '💻', type: 'income',  isDefault: true },
  { name: 'Investment',      icon: '📈', type: 'income',  isDefault: true },
  { name: 'Gift',            icon: '🎁', type: 'both',    isDefault: true },
  { name: 'Other',           icon: '📁', type: 'both',    isDefault: true },
];

const PAYMENT_METHODS = ['cash', 'card', 'upi', 'bank_transfer'];

const randomBetween = (min, max) =>
  Math.round((Math.random() * (max - min) + min) * 100) / 100;

const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const generateTransactions = (userId) => {
  const expenseCategories = ['Food & Dining', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Utilities'];
  const incomeCategories  = ['Salary', 'Freelance', 'Investment'];

  const txns = [];

  // 3 months of demo data
  for (let m = 0; m < 3; m++) {
    // Add a salary income
    const salaryDate = new Date();
    salaryDate.setMonth(salaryDate.getMonth() - m);
    salaryDate.setDate(1);
    txns.push({
      user: userId, type: 'income', title: 'Monthly Salary',
      amount: randomBetween(40000, 60000), category: 'Salary',
      paymentMethod: 'bank_transfer', date: salaryDate, note: 'Monthly take-home'
    });

    // Add random expense transactions
    for (let i = 0; i < 8; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - m);
      d.setDate(Math.floor(Math.random() * 28) + 1);
      const cat = randomFrom(expenseCategories);
      txns.push({
        user: userId, type: 'expense', title: `${cat} expense`,
        amount: randomBetween(100, 3000), category: cat,
        paymentMethod: randomFrom(PAYMENT_METHODS), date: d, note: ''
      });
    }

    // Add an occasional extra income
    if (Math.random() > 0.5) {
      const d = new Date();
      d.setMonth(d.getMonth() - m);
      d.setDate(15);
      const cat = randomFrom(incomeCategories.slice(1));
      txns.push({
        user: userId, type: 'income', title: `${cat} income`,
        amount: randomBetween(2000, 15000), category: cat,
        paymentMethod: 'bank_transfer', date: d, note: ''
      });
    }
  }

  return txns;
};

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Transaction.deleteMany({}),
    ]);
    console.log('🗑  Cleared existing data');

    // Seed categories
    await Category.insertMany(DEFAULT_CATEGORIES);
    console.log(`✅ Inserted ${DEFAULT_CATEGORIES.length} categories`);

    // Seed admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@expense.com',
      password: 'admin123',
      role: 'admin',
      status: 'active',
    });
    console.log(`✅ Admin created: ${admin.email}`);

    // Seed regular user
    const user = await User.create({
      name: 'Demo User',
      email: 'demo@expense.com',
      password: 'demo1234',
      role: 'user',
      status: 'active',
    });
    console.log(`✅ User created: ${user.email}`);

    // Seed transactions for demo user
    const txns = generateTransactions(user._id);
    await Transaction.insertMany(txns);
    console.log(`✅ Inserted ${txns.length} transactions for demo user`);

    console.log('\n🌱 Seed complete!');
    console.log('  Admin → admin@expense.com / admin123');
    console.log('  User  → demo@expense.com  / demo1234');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
