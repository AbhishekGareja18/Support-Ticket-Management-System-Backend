const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function protect(req, res, next) {
    let authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer')) {
        let token = authHeader.split(' ')[1];

        try {
            let decoded = jwt.verify(token, process.env.JWT_SECRET);
            let user = await User.findById(decoded.id).populate('role');

            if (!user) {
                return res.status(401).json({ message: "invalid user" });
            }

            req.user = user;
            req.user.roleName = user.role.name; // helper for authorize
            next();
        } catch (err) {
            res.status(401).json({ message: "bad token" });
        }
    } else {
        res.status(401).json({ message: "no token" });
    }
}

function authorize() {
    let allowed = Array.from(arguments);

    return function (req, res, next) {
        let hasAccess = false;

        // checking each role one by one manually
        for (let i = 0; i < allowed.length; i++) {
            if (req.user.roleName === allowed[i]) {
                hasAccess = true;
                break;
            }
        }

        if (hasAccess === false) {
            return res.status(403).json({ message: "sorry, you cannot access this" });
        }
        next();
    };
}

module.exports = { protect, authorize };
