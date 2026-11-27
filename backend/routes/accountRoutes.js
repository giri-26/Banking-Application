const express = require('express');
const { getBalance, getDashboardSummary } = require('../controllers/accountController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticateToken);
router.get('/balance', getBalance);
router.get('/dashboard', getDashboardSummary);

module.exports = router;
