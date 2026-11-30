const express = require('express');
const router = express.Router();
const borrowRecordController = require('../controllers/borrowRecordController');
const { authenticateToken, isAdmin } = require('../middleware/auth');

router.use(authenticateToken);

router.post('/', borrowRecordController.borrowForUser);
router.get('/:recordId', borrowRecordController.getOne);
router.patch('/:recordId/return', borrowRecordController.returnOne);
router.delete('/:recordId', isAdmin, borrowRecordController.deleteOne);

module.exports = router;
