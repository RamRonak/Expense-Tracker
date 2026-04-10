const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
      maxlength: [50, 'Category name cannot exceed 50 characters'],
    },
    icon: {
      type: String,
      default: '📁',
    },
    type: {
      type: String,
      enum: { values: ['income', 'expense', 'both'], message: 'Type must be income, expense, or both' },
      default: 'both',
    },
    isDefault: {
      type: Boolean,
      default: false, // true for system-seeded categories
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

CategorySchema.index({ type: 1 });

module.exports = mongoose.model('Category', CategorySchema);
