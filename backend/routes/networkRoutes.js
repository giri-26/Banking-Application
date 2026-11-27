const express = require('express');
const { getLogs, clearLogs } = require('../controllers/networkController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticateToken, authorizeRoles('ADMIN'));
router.get('/logs', getLogs);
router.delete('/logs', clearLogs);

module.exports = router;
