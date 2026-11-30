const userService = require('../services/userService');
const borrowRecordService = require('../services/borrowRecordService');
const Logger = require('../logger');

function sendError(res, err) {
    Logger.log('CONTROLLER', 'Error : ' + err.message);
    const statusCode = err.statusCode || (err.code === 11000 ? 409 : 400); // 11000 = duplicate in database, 409 = conflict, 400 = bad request
    res.status(statusCode).json({ error: err.message });
}

exports.getAll = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Get all users');
        const users = await userService.getAll();
        res.render('user/users', { title: "Users Page", users: users});
    } catch (err) {
        sendError(res, err);
    }
};

exports.getProfile = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Get profile for user : ' + req.user.id);
        const profile = await userService.getOne(req.user.id);
        const records = await borrowRecordService.getForCard(profile.libraryCard._id.toString());
        const borrowedRecords = records.filter(r => !r.returnDate);
        const returnedRecords = records.filter(r => r.returnDate);
        res.render('user/profile', { title: "Profile Page", profile, borrowedRecords, returnedRecords });
    } catch (err) {
        sendError(res, err);
    }
};

exports.getOne = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Get user with ID : ' + req.params.userId);
        const member = await userService.getOne(req.params.userId);
        const records = await borrowRecordService.getForCard(member.libraryCard._id.toString());
        const borrowedRecords = records.filter(r => !r.returnDate);
        const returnedRecords = records.filter(r => r.returnDate);
        res.render('user/single', { title: member.name || member.email, member, borrowedRecords, returnedRecords });
    } catch (err) {
        sendError(res, err);
    }
};

exports.getEdit = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Edit page for user with ID : ' + req.params.userId);
        const member = await userService.getOne(req.params.userId);
        res.render('user/edit', { title: 'Edit ' + (member.name || member.email), member });
    } catch (err) {
        sendError(res, err);
    }
};

exports.addOne = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Add new user');
        const user = await userService.addOne(req.body);
        res.status(201).json(user);
    } catch (err) {
        sendError(res, err);
    }
};

exports.updateOne = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Update user with ID : ' + req.params.userId);
        const data = { ...req.body };
        if (data.password === '') delete data.password; // blank password field = keep the current one
        if (req.params.userId === req.user.id && data.role && data.role !== req.user.role) {
            const error = new Error('You cannot change your own role');
            error.statusCode = 400;
            throw error;
        }
        const user = await userService.updateOne(req.params.userId, data);
        res.status(200).json(user);
    } catch (err) {
        sendError(res, err);
    }
};

exports.deleteOne = async (req, res) => {
    try {
        Logger.log('CONTROLLER', 'Delete user with ID : ' + req.params.userId);
        if (req.params.userId === req.user.id) {
            const error = new Error('You cannot delete your own account');
            error.statusCode = 400;
            throw error;
        }
        await userService.deleteOne(req.params.userId);
        res.status(204).send();
    } catch (err) {
        sendError(res, err);
    }
};
