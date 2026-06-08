const Transaction = require('../models/Transaction');

/**
 * GET /api/transactions
 * Fetch all transactions with optional filtering by:
 * - category, type, startDate, endDate, search (title)
 */
const getAllTransactions = async (req, res) => {
  try {
    const { category, type, startDate, endDate, search } = req.query;
    const filter = {};

    // Category filter
    if (category && category !== 'All') {
      filter.category = category;
    }

    // Type filter (income / expense)
    if (type && type !== 'All') {
      filter.type = type;
    }

    // Date range filter
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999); // include entire end day
        filter.date.$lte = end;
      }
    }

    // Search by title (case-insensitive)
    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const transactions = await Transaction.find(filter).sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * POST /api/transactions
 * Create a new transaction
 */
const createTransaction = async (req, res) => {
  try {
    const { title, amount, type, category, date, note } = req.body;

    // Validate required fields
    if (!title || !amount || !type || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, amount, type, and category are required.',
      });
    }

    const transaction = await Transaction.create({
      title,
      amount: parseFloat(amount),
      type,
      category,
      date: date ? new Date(date) : new Date(),
      note: note || '',
    });

    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    // Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/transactions/:id
 * Update an existing transaction by its MongoDB ID
 */
const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, amount, type, category, date, note } = req.body;

    const transaction = await Transaction.findByIdAndUpdate(
      id,
      {
        title,
        amount: parseFloat(amount),
        type,
        category,
        date: date ? new Date(date) : undefined,
        note: note || '',
      },
      { new: true, runValidators: true } // return updated doc & re-validate
    );

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * DELETE /api/transactions/:id
 * Delete a transaction by its MongoDB ID
 */
const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findByIdAndDelete(id);

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found.' });
    }

    res.status(200).json({ success: true, message: 'Transaction deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/transactions/summary
 * Returns aggregated totals: total income, total expense, net balance,
 * category breakdown, and monthly income vs expense for the last 6 months.
 */
const getSummary = async (req, res) => {
  try {
    // Overall totals by type
    const totals = await Transaction.aggregate([
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpense = 0;

    totals.forEach((t) => {
      if (t._id === 'income') totalIncome = t.total;
      if (t._id === 'expense') totalExpense = t.total;
    });

    // Category breakdown (expenses only, for pie chart)
    const categoryBreakdown = await Transaction.aggregate([
      { $match: { type: 'expense' } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
        },
      },
      { $sort: { total: -1 } },
    ]);

    // Monthly summary for the last 6 months (bar chart)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyData = await Transaction.aggregate([
      { $match: { date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense,
        categoryBreakdown,
        monthlyData,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getSummary,
};
