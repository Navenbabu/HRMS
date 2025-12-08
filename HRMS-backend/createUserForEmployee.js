// Script to list all employees and create User accounts for them
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';
import Employee from './src/models/Employee.js';

dotenv.config();

async function createUsersForAllEmployees() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB\n');

        // Find all employees
        const employees = await Employee.find({ isDeleted: false });

        console.log(`Found ${employees.length} employees:\n`);

        for (const employee of employees) {
            console.log(`📋 ${employee.firstName} ${employee.lastName}`);
            console.log(`   Email: ${employee.email}`);
            console.log(`   ID: ${employee.employeeId}`);

            // Check if User already exists
            const existingUser = await User.findOne({ email: employee.email });

            if (existingUser) {
                console.log(`   ✅ User account exists\n`);
                continue;
            }

            // Create User account
            try {
                const user = await User.create({
                    username: employee.email.split('@')[0],
                    email: employee.email,
                    password: 'Employee@123',
                    role: 'employee',
                    employee: employee._id,
                    mustChangePassword: true,
                    permissions: [
                        'attendance.view_own',
                        'leave.apply',
                        'leave.view_own',
                        'payroll.view_own',
                        'profile.view_own',
                        'profile.update_own',
                        'claims.submit'
                    ]
                });

                // Link user to employee
                employee.user = user._id;
                await employee.save();

                console.log(`   ✅ User account created (Password: Employee@123)\n`);
            } catch (error) {
                console.log(`   ❌ Failed: ${error.message}\n`);
            }
        }

        console.log('Done!');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

createUsersForAllEmployees();
