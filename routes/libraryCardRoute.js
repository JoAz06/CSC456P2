const express = require('express');
const router = express.Router();
const libraryCardController = require('../controllers/libraryCardController');
const borrowRecordController = require('../controllers/borrowRecordController');
const { authenticateToken, isAdmin } = require('../middleware/auth');

router.use(authenticateToken, isAdmin);

router.get('/', libraryCardController.getAll);
router.get('/new', libraryCardController.getNew);
router.get('/:cardId', libraryCardController.getOne);
router.get('/:cardId/edit', libraryCardController.getEdit);
router.post('/', libraryCardController.addOne);
router.put('/:cardId', libraryCardController.updateOne);
router.delete('/:cardId', libraryCardController.deleteOne);
router.get('/:cardId/borrow-records', borrowRecordController.getForCard);
router.post('/:cardId/borrow-records', borrowRecordController.addToCard);

module.exports = router;
