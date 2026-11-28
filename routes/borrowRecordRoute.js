const express = require('express');
const router = express.Router();
const borrowRecordController = require('../controllers/borrowRecordController');
const { authenticateToken, isAdmin } = require('../middleware/auth');

router.post('/', authenticateToken, borrowRecordController.borrowForUser);
router.get('/:recordId', borrowRecordController.getOne);
router.patch('/:recordId/return', borrowRecordController.returnOne);

module.exports = router;
