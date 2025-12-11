
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import User from '../models/User.js';
import PerformanceCycle from '../models/PerformanceCycle.js';
import PerformanceReview from '../models/PerformanceReview.js';

// Setup environment
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const seedPerformanceData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // 1. Get Users
        const employees = await User.find({ role: 'employee' });
        const managers = await User.find({ role: 'manager' });
        const admin = await User.findOne({ role: 'admin' });

        if (employees.length === 0) {
            console.log('No employees found. Run seedUsers first.');
            process.exit(1);
        }

        // 2. Clear existing Performance Data
        await PerformanceCycle.deleteMany({});
        await PerformanceReview.deleteMany({});
        console.log('Cleared existing performance data');

        // 3. Create Performance Cycle
        const today = new Date();
        const cycle = await PerformanceCycle.create({
            title: 'Annual Review 2025',
            startDate: new Date(today.getFullYear(), 0, 1),
            endDate: new Date(today.getFullYear(), 11, 31),
            status: 'ACTIVE',
            createdBy: admin._id
        });
        console.log('Created Performance Cycle:', cycle.title);

        // 4. Create Reviews for each employee
        const reviews = [];
        for (const emp of employees) {
            // Find their manager or default to first manager or admin
            const reviewer = emp.reportingManager || (managers.length > 0 ? managers[0]._id : admin._id);

            reviews.push({
                employee: emp._id,
                reviewer: reviewer,
                cycle: cycle._id,
                status: 'DRAFT', // Initial status
                selfRating: undefined,
                selfComment: '',
                managerRating: undefined,
                managerComment: '',
                finalRating: undefined
            });
        }

        const createdReviews = await PerformanceReview.insertMany(reviews);
        console.log(`Created ${createdReviews.length} performance reviews`);

        console.log('Seeding completed successfully');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seedPerformanceData();
