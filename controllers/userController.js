const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Role = require('../models/Role');

async function createUser(req, res) {
    // using role_id as per swagger and user request
    let { name, email, password, role_id } = req.body;

    if (!name || !email || !password || !role_id) {
        return res.status(400).json({ message: "all fields are required" });
    }

    try {
        // we need to find the real Role ObjectId because in MongoDB it is not just a number
        let targetRoleName = "";
        if (role_id == 1) targetRoleName = "MANAGER";
        else if (role_id == 2) targetRoleName = "SUPPORT";
        else if (role_id == 3) targetRoleName = "USER";

        let findRole = await Role.findOne({ name: targetRoleName });
        if (!findRole) {
            return res.status(400).json({ message: "invalid role id" });
        }

        let salt = bcrypt.genSaltSync(10);
        let hashedPassword = bcrypt.hashSync(password, salt);

        let newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: findRole._id
        });

        res.status(201).json({
            id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            created_at: newUser.created_at
        });
    } catch (err) {
        res.status(500).json({ message: "error creating user" });
    }
}

async function getUsers(req, res) {
    try {
        console.log("fetching all users for manager screen...");
        let users = await User.find().populate('role');

        // manually building the response list
        let result = [];
        for (let i = 0; i < users.length; i++) {
            let u = users[i];
            let obj = {
                id: u._id,
                name: u.name,
                email: u.email,
                role: u.role.name
            };
            result.push(obj);
        }
        res.json(result);
    } catch (err) {
        console.log("error while loading users list");
        res.status(500).json({ message: "error getting users" });
    }
}

module.exports = { createUser, getUsers };
