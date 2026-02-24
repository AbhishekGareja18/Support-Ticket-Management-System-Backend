const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// function to connect to mongo
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB is connected ok");

        // initial data setup
        setupDefaultData();
    } catch (err) {
        console.log("mongo connection error:");
        console.error(err);
        process.exit(1);
    }
};

// models for setup
const Role = require('../models/Role');
const User = require('../models/User');

const setupDefaultData = async () => {
    // 1. check roles
    let roleCount = await Role.countDocuments();
    if (roleCount === 0) {
        console.log("seeding roles and admin...");
        let roles = await Role.insertMany([
            { name: 'MANAGER' },
            { name: 'SUPPORT' },
            { name: 'USER' }
        ]);

        // 2. add admin user
        let managerRole = roles.find(r => r.name === 'MANAGER');
        let pass = bcrypt.hashSync('admin123', 10);

        await User.create({
            name: 'Admin Manager',
            email: 'admin@helpdesk.com',
            password: pass,
            role: managerRole._id
        });
        console.log("admin user created: admin@helpdesk.com / admin123");
    }
};

module.exports = { connectDB };
