const User = require('../models/User');
const Transaction = require('../models/Transaction');

// @route  GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route  PUT /api/admin/users/:id/status
const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route  PUT /api/admin/users/:id/role
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route  DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    // Also delete their transactions
    await Transaction.deleteMany({ user: req.params.id });
    res.json({ success: true, message: 'User and their transactions deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route  GET /api/admin/stats
const getPlatformStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: 'active' });
    const totalTransactions = await Transaction.countDocuments();

    const [agg] = await Transaction.aggregate([
      {
        $group: {
          _id: null,
          totalVolume: { $sum: '$amount' },
          totalIncome: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
          totalExpense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        totalTransactions,
        totalVolume: agg?.totalVolume || 0,
        totalIncome: agg?.totalIncome || 0,
        totalExpense: agg?.totalExpense || 0,
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route  GET /api/admin/transactions
const getAllTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 30, userId } = req.query;
    const filter = {};
    if (userId) filter.user = userId;

    const total = await Transaction.countDocuments(filter);
    const transactions = await Transaction.find(filter)
      .populate('user', 'name email')
      .sort('-date')
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, total, transactions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAllUsers, updateUserStatus, updateUserRole, deleteUser, getPlatformStats, getAllTransactions };
