const express = require('express');
const { getFormalSpec, getTransactionDfa, simulateDfa } = require('../controllers/dfaController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/spec', getFormalSpec);
router.post('/simulate', authenticateToken, simulateDfa);
router.get('/:transactionId', authenticateToken, getTransactionDfa);

module.exports = router;
