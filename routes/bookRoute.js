const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const { authenticateToken, isAdmin } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', bookController.getAll);
router.get('/:isbn', bookController.getOne);
router.post('/', isAdmin, bookController.addOne);
router.put('/:isbn', isAdmin, bookController.updateOne);
router.delete('/:isbn', isAdmin, bookController.deleteOne);
router.post('/:isbn/genre/:name', isAdmin, bookController.addGenre);
router.delete('/:isbn/genre/:name', isAdmin, bookController.removeGenre);

module.exports = router;
