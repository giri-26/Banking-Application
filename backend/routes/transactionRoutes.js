const express = require('express');
const { listTransactions, getTransactionDetails } = require('../controllers/transactionController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticateToken);
router.get('/', listTransactions);
router.get('/:transactionId', getTransactionDetails);

module.exports = router;
