const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });
const Admin = require('../models/Admin');

const adminSeed = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const existing = await Admin.findOne({ email: 'admin@gmail.com' });
    if (existing) {
        console.log('Admin already exists:', existing.email);
        process.exit(0);
    }
    const hashedPassword = await bcrypt.hash('admin1234', 10);
    const res = await Admin.create({
        name: 'Satyam Shukla',
        email: 'admin@gmail.com',
        password: hashedPassword,
    });
    console.log('Admin seeded:', res.email);
    process.exit(0);
};

adminSeed().catch(err => {
    console.error(err);
    process.exit(1);
});