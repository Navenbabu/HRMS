const mongoose = require('mongoose');
require('dotenv').config();
const { Department } = require('../models/Department');
const { Designation } = require('../models/Designation');
const { Grade } = require('../models/Grade');

const verifyData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const deptCount = await Department.countDocuments();
        const desigCount = await Designation.countDocuments();
        const gradeCount = await Grade.countDocuments();

        console.log('--- DATA COUNTS ---');
        console.log(`Departments: ${deptCount}`);
        console.log(`Designations: ${desigCount}`);
        console.log(`Grades: ${gradeCount}`);

        if (deptCount > 0) {
            const sample = await Department.findOne();
            console.log('Sample Department:', JSON.stringify(sample, null, 2));
        }

    } catch (error) {
        console.error('Error verifying data:', error);
    } finally {
        await mongoose.disconnect();
    }
};

verifyData();
