const express = require('express');
const {
  getStats,
  getCustomers,
  getAllTransactions,
  getAllDfaLogs,
} = require('../controllers/adminController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticateToken, authorizeRoles('ADMIN'));
router.get('/stats', getStats);
router.get('/customers', getCustomers);
router.get('/transactions', getAllTransactions);
router.get('/dfa-logs', getAllDfaLogs);

module.exports = router;
