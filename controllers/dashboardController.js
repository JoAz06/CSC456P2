const Book = require('../models/Book');
const userService = require('../services/userService');
const borrowRecordService = require('../services/borrowRecordService');
const Logger = require('../logger');

function sendError(res, err) {
    Logger.log('CONTROLLER', 'Error : ' + err.message);
    res.status(err.statusCode || 400).json({ error: err.message });
}

exports.render = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Dashboard for user : ' + req.user.id);
        if (req.user.role === 'admin') {
            const users = await userService.getAll();
            const totalBooks = await Book.countDocuments();
            const borrowedBooks = await Book.countDocuments({ isBorrowed: true });

            const loans = [];
            users.forEach(u => {
                u.libraryCard.borrowList.forEach(record => {
                    if (!record.returnDate) loans.push({ member: u.name || u.email, record });
                });
            });
            return res.render('dashboard/dashboard', { title: 'Dashboard', totalBooks, borrowedBooks, members: users.filter(u => u.role === 'member').length, loans });
        }

        const profile = await userService.getOne(req.user.id);
        const records = await borrowRecordService.getForCard(profile.libraryCard._id.toString());
        res.render('dashboard/dashboard', { title: 'Dashboard', loans: records.filter(r => !r.returnDate) });
    } catch (err) {
        sendError(res, err);
    }
};
