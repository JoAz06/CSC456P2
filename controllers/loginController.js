const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const userService = require('../services/userService');
const libraryCardService = require('../services/libraryCardService');
const Logger = require('../logger');
const { revokeToken } = require('../middleware/auth');

function jwtGenAuth(user){
    return jwt.sign(
        { id: user._id, email: user.email, role: user.role, name: user.name },
        process.env.JWT_SECRET,
        // jwtid makes every token unique, so revoking one at logout never blocks a new login
        { expiresIn: "1h", jwtid: crypto.randomUUID() }
        );
}

exports.renderLogin = (req, res) => {
    res.render("account/login", {user: req.user || null});
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body || {};
        if (!email || !password) return res.status(400).render("account/login", {error: "Invalid Credentials"});

        const user = await User.findOne({ email }).select('+password');
        if (!user) return res.status(400).render("account/login", {error: "Invalid Credentials"});

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).render("account/login", {error: "Invalid Credentials"});

        const token = jwtGenAuth(user);

        res.cookie("token", token, { httpOnly: true });
        res.redirect("/dashboard");
    } catch (err) {
        Logger.log('CONTROLLER', 'Error : ' + err.message);
        res.status(500).render("account/login", {error: "Something went wrong, please try again"});
    }
};

exports.logout = (req, res) => {
    // Revoke the token too, so a copied token stops working after logout
    if (req.cookies.token) revokeToken(req.cookies.token);
    res.clearCookie("token");
    res.redirect("/");
};

exports.renderRegister = (req, res) => {
    res.render("account/register", {user: req.user || null});
};

exports.register = async (req, res) => {
    let card;
    try {
        Logger.log('CONTROLLER', 'Register new user');
        let cardData = {cardNumber: Date.now(), issueDate: Date.now()};
        if (req.body.expiryDate) cardData.expiryDate = req.body.expiryDate;
        card = await libraryCardService.addOne(cardData);
        let userData = {...req.body, libraryCard: card._id};
        const user = await userService.addOne(userData);
        res.redirect("/user");
    } catch (err) {
        // The user wasn't created, so remove the card made for them
        if (card) await libraryCardService.deleteOne(card._id.toString()).catch(() => {});
        res.status(400).render("account/register", {error: err.message}); // Maybe better error handling for later
    }
};
