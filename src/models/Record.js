const mongoose = require('mongoose');

const RECORD_TYPES = ['income', 'expense'];

const CATEGORIES = [
  // Income categories
  'salary', 'freelance', 'investment', 'rental', 'business', 'bonus', 'gift', 'other_income',
  // Expense categories
  'food', 'transport', 'utilities', 'housing', 'healthcare', 'education',
  'entertainment', 'shopping', 'insurance', 'savings', 'other_expense',
];

const recordSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    type: {
      type: String,
      required: [true, 'Type is required'],
      enum: { values: RECORD_TYPES, message: `Type must be one of: ${RECORD_TYPES.join(', ')}` },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      lowercase: true,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Note must not exceed 500 characters'],
      default: '',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Record must belong to a user'],
    },
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
recordSchema.index({ createdBy: 1 });
recordSchema.index({ date: -1 });
recordSchema.index({ type: 1 });
recordSchema.index({ category: 1 });
recordSchema.index({ date: -1, type: 1, category: 1 }); // Compound for dashboard queries

// ─── Query Middleware: Exclude soft-deleted records ───────────────────────────
recordSchema.pre(/^find/, function (next) {
  if (!this.getOptions().includeDeleted) {
    this.where({ isDeleted: { $ne: true } });
  }
  next();
});

const Record = mongoose.model('Record', recordSchema);

module.exports = Record;
