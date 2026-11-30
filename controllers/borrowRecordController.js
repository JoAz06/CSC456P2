const borrowRecordService = require('../services/borrowRecordService');
const userService = require('../services/userService');
const Logger = require('../logger');

function sendError(res, err) {
    Logger.log('CONTROLLER', 'Error : ' + err.message);
    const statusCode = err.statusCode || (err.code === 11000 ? 409 : 400); // 11000 = duplicate in database, 409 = conflict, 400 = bad request
    res.status(statusCode).json({ error: err.message });
}

// Members may only touch borrow records on their own library card; admins may touch any
async function checkOwnRecord(req, message) {
    if (req.user.role === 'admin') return;
    const me = await userService.getOne(req.user.id);
    const isMine = me.libraryCard.borrowList.some(id => id.toString() === req.params.recordId);
    if (!isMine) {
        const forbidden = new Error(message);
        forbidden.statusCode = 403;
        throw forbidden;
    }
}

exports.getForCard = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Get borrow records for library card : ' + req.params.cardId);
        const records = await borrowRecordService.getForCard(req.params.cardId);
        res.status(200).json(records);
    } catch (err) {
        sendError(res, err);
    }
};

exports.addToCard = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Add borrow record to library card : ' + req.params.cardId);
        const record = await borrowRecordService.addToCard(req.params.cardId, req.body);
        res.status(201).json(record);
    } catch (err) {
        sendError(res, err);
    }
};

exports.borrowForUser = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Borrow book : ' + req.body.bookId + ' for user : ' + req.user.id);
        const record = await borrowRecordService.borrowForUser(req.user.id, req.body.bookId);
        res.status(201).json(record);
    } catch (err) {
        sendError(res, err);
    }
};

exports.getOne = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Get borrow record with ID : ' + req.params.recordId);
        await checkOwnRecord(req, 'You can only view your own borrow records');
        const record = await borrowRecordService.getOne(req.params.recordId);
        res.status(200).json(record);
    } catch (err) {
        sendError(res, err);
    }
};

exports.deleteOne = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Delete borrow record with ID : ' + req.params.recordId);
        await borrowRecordService.deleteOne(req.params.recordId);
        res.status(204).send();
    } catch (err) {
        sendError(res, err);
    }
};

exports.returnOne = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Return borrow record with ID : ' + req.params.recordId);
        await checkOwnRecord(req, 'You can only return your own books');
        const record = await borrowRecordService.returnOne(req.params.recordId);
        res.status(200).json(record);
    } catch (err) {
        sendError(res, err);
    }
};
