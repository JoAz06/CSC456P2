const express = require('express');
const router = express.Router();
const logger = require('../logger');
const { authenticateToken, isAdmin } = require('../middleware/auth');

router.use(authenticateToken, isAdmin);

router.get('/', logger.getLogs);

module.exports = router;