const Category = require('../models/Category');

// @desc   Get all categories
// @route  GET /api/categories
// @access Private
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort('name');
    res.json({ success: true, count: categories.length, data: categories });
  } catch (err) {
    next(err);
  }
};

// @desc   Create a category
// @route  POST /api/categories
// @access Private
const createCategory = async (req, res, next) => {
  try {
    const { name, icon, type } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Category name is required.' });

    const category = await Category.create({
      name,
      icon: icon || '📁',
      type: type || 'both',
      createdBy: req.user._id,
    });
    res.status(201).json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
};

// @desc   Update a category
// @route  PUT /api/categories/:id
// @access Private
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found.' });

    // Only the creator or an admin can update
    const isOwner = category.createdBy && category.createdBy.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this category.' });
    }

    const { name, icon, type } = req.body;
    if (name) category.name = name;
    if (icon) category.icon = icon;
    if (type) category.type = type;

    await category.save();
    res.json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
};

// @desc   Delete a category
// @route  DELETE /api/categories/:id
// @access Private/Admin
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found.' });

    if (category.isDefault) {
      return res.status(400).json({ success: false, message: 'Cannot delete a default system category.' });
    }

    await category.deleteOne();
    res.json({ success: true, message: 'Category deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
