const Transaction = require('../models/Transaction');

// @desc   Get all transactions for the logged-in user
// @route  GET /api/transactions
// @access Private
const getTransactions = async (req, res, next) => {
  try {
    const {
      type,
      category,
      paymentMethod,
      startDate,
      endDate,
      sort = '-date',
      page = 1,
      limit = 20,
      search,
    } = req.query;

    const filter = { user: req.user._id };
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (paymentMethod) filter.paymentMethod = paymentMethod;
    if (search) filter.title = { $regex: search, $options: 'i' };

    // Date range filter
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const total = await Transaction.countDocuments(filter);
    const transactions = await Transaction.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      transactions,
    });
  } catch (err) {
    next(err);
  }
};

// @desc   Get income/expense summary
// @route  GET /api/transactions/summary
// @access Private
const getSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const match = { user: req.user._id };

    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = new Date(startDate);
      if (endDate) match.date.$lte = new Date(endDate);
    }

    const [result] = await Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalIncome: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
          totalExpense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } },
          count: { $sum: 1 },
        },
      },
    ]);

    const income = result?.totalIncome || 0;
    const expense = result?.totalExpense || 0;
    res.json({
      success: true,
      income,
      expense,
      balance: income - expense,
      count: result?.count || 0,
    });
  } catch (err) {
    next(err);
  }
};

// @desc   Get category-level spending breakdown
// @route  GET /api/transactions/category-breakdown
// @access Private
const getCategoryBreakdown = async (req, res, next) => {
  try {
    const { type = 'expense', startDate, endDate } = req.query;
    const match = { user: req.user._id, type };

    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = new Date(startDate);
      if (endDate) match.date.$lte = new Date(endDate);
    }

    const breakdown = await Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
      {
        $project: {
          _id: 0,
          category: '$_id',
          total: 1,
          count: 1,
        },
      },
    ]);

    res.json({ success: true, type, data: breakdown });
  } catch (err) {
    next(err);
  }
};

// @desc   Create a transaction
// @route  POST /api/transactions
// @access Private
const createTransaction = async (req, res, next) => {
  try {
    const { title, amount, type, category, paymentMethod, date, note } = req.body;

    if (!title || !amount || !type)
      return res.status(400).json({ success: false, message: 'title, amount, and type are required.' });

    const transaction = await Transaction.create({
      user: req.user._id,
      title,
      amount,
      type,
      category: category || 'Other',
      paymentMethod: paymentMethod || 'other',
      date,
      note,
    });
    res.status(201).json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
};

// @desc   Update a transaction
// @route  PUT /api/transactions/:id
// @access Private
const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
    if (!transaction)
      return res.status(404).json({ success: false, message: 'Transaction not found.' });

    const allowedFields = ['title', 'amount', 'type', 'category', 'paymentMethod', 'date', 'note'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) transaction[field] = req.body[field];
    });

    await transaction.save();
    res.json({ success: true, data: transaction });
  } catch (err) {
    next(err);
  }
};

// @desc   Delete a transaction
// @route  DELETE /api/transactions/:id
// @access Private
const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!transaction)
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    res.json({ success: true, message: 'Transaction deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTransactions,
  getSummary,
  getCategoryBreakdown,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
