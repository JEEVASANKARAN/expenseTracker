const express = require('express');
const router = express.Router();
const {
  getAllTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getSummary,
} = require('../controllers/transactionController');

// IMPORTANT: /summary must be defined before /:id to avoid route collision
router.get('/summary', getSummary);

router.route('/').get(getAllTransactions).post(createTransaction);

router.route('/:id').put(updateTransaction).delete(deleteTransaction);

module.exports = router;
