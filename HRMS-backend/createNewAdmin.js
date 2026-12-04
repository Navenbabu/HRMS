
import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import readline from 'readline/promises';
import { stdin as input, stdout as output } from 'process';
import User from './src/models/User.js';

const rl = readline.createInterface({ input, output });

const createSuperAdmin = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is missing in .env');
        }

        if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
            throw new Error('JWT secrets are missing in .env');
        }

        const username = (await rl.question('Enter Super Admin username: ')).trim();
        const email = (await rl.question('Enter Super Admin email: ')).trim().toLowerCase();
        const password = await rl.question('Enter new password (minimum 6 characters): ');

        if (username.length < 3) {
            throw new Error('Username must contain at least 3 characters');
        }

        if (password.length < 6) {
            throw new Error('Password must contain at least 6 characters');
        }

        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB connected successfully');

        const existingUser = await User.findOne({
            $or: [{ username }, { email }]
        });

        if (existingUser) {
            throw new Error(
                'Username or email already exists. No account was created.'
            );
        }

        const superAdmin = await User.create({
            username,
            email,
            password,
            role: 'admin',
            isActive: true,
            mustChangePassword: true,
            permissions: []
        });

        console.log('\nSuper Admin account created successfully!');
        console.log('Username:', superAdmin.username);
        console.log('Email:', superAdmin.email);
        console.log('Role:', superAdmin.role);
        console.log('Active:', superAdmin.isActive);
        console.log('Must change password:', superAdmin.mustChangePassword);

    } catch (error) {
        console.error('\nError:', error.message);
        process.exitCode = 1;
    } finally {
        rl.close();

        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

createSuperAdmin();

