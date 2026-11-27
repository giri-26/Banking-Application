const express = require('express');
const { createTransfer } = require('../controllers/transferController');
const { authenticateToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticateToken);
router.post('/', authorizeRoles('CUSTOMER'), createTransfer);

module.exports = router;
