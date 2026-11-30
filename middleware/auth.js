const jwt = require('jsonwebtoken');

// Tokens revoked at logout, mapped to when they expire (ms). Kept in memory only.
const revokedTokens = new Map();

function revokeToken(token) {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) return;
    revokedTokens.set(token, decoded.exp * 1000);
    // Drop entries whose token has expired anyway
    for (const [t, exp] of revokedTokens) {
        if (exp < Date.now()) revokedTokens.delete(t);
    }
}

function isRevoked(token) {
    return revokedTokens.has(token);
}

function authenticateToken(req, res, next) {
    const token = req.cookies.token;
    if (!token) return res.redirect('/account/login');
    if (isRevoked(token)) {
        res.clearCookie('token');
        return res.redirect('/account/login');
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            res.clearCookie('token');
            return res.redirect('/account/login');
        }
        req.user = user;
        res.locals.user = user;
        next();
    });
}

function isAdmin(req, res, next) {
    if (req.user.role !== 'admin') return res.status(403).send('Forbidden');
    next();
}

module.exports = { authenticateToken, isAdmin, revokeToken, isRevoked };