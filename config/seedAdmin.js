const bcrypt = require('bcrypt');
const userModel = require('../models/userSchema');

/**
 * Idempotently ensures the initial administrator account exists.
 * Reads ADMIN_EMAIL and ADMIN_PASSWORD from environment variables.
 * Does not overwrite an existing admin's password on subsequent restarts.
 */
const seedAdmin = async () => {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
        console.warn('ADMIN_EMAIL or ADMIN_PASSWORD not set; skipping automatic admin initialization.');
        return null;
    }

    const existing = await userModel.findOne({ email: adminEmail });
    if (existing) {
        if (existing.role !== 'admin') {
            existing.role = 'admin';
            await existing.save();
            console.log(`Updated existing account ${adminEmail} to admin role.`);
        } else {
            console.log(`Admin account already exists (${adminEmail}); skipping creation.`);
        }
        return existing;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    const admin = await userModel.create({
        name: process.env.ADMIN_NAME?.trim() || 'Nutrify Admin',
        Age: 30,
        email: adminEmail,
        password: hashedPassword,
        height: 170,
        weight: 70,
        role: 'admin',
        mustChangePassword: true
    });

    console.log(`Initial admin account created for ${adminEmail}.`);
    return admin;
};

module.exports = seedAdmin;
