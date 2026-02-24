const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');


async function login(req, res) {
    let email = req.body.email;
    let password = req.body.password;

    console.log("trying to login user: " + email);
    if (!email || !password) {
        console.log("login failed: data missing");
        return res.status(400).json({ message: "email and password are required" });
    }

    try {
       
        let user = await User.findOne({ email: email }).populate('role');

        if (!user) {
            return res.status(401).json({ message: "user not found" });
        }

        if (user) {
            console.log("user found, now checking password...");
        }


        let isPower = bcrypt.compareSync(password, user.password);
        if (!isPower) {
            return res.status(401).json({ message: "wrong password" });
        }

     
        let token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '24h' });

       
        let responseData = {
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: {
                    id: user.role._id,
                    name: user.role.name
                },
                created_at: user.created_at
            }
        };
        res.json(responseData);
    } catch (err) {
        res.status(500).json({ message: "login error" });
    }
}

module.exports = { login };
