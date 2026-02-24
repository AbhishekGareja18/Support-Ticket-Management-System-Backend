const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');


const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB is connected ok");

        
        setupDefaultData();
    } catch (err) {
        console.log("mongo connection error:");
        console.error(err);
        process.exit(1);
    }
};

const Role = require('../models/Role');
const User = require('../models/User');

const setupDefaultData = async () => {

    let roleCount = await Role.countDocuments();
    if (roleCount === 0) {
        console.log("seeding roles and admin...");
        let roles = await Role.insertMany([
            { name: 'MANAGER' },
            { name: 'SUPPORT' },
            { name: 'USER' }
        ]);

   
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
