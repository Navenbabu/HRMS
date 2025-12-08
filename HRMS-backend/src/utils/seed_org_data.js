import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Department from '../models/Department.js';
import Designation from '../models/Designation.js';

dotenv.config();

const departments = [
    { name: "Administration", code: "ADM", description: "General Administration", type: "Administrative" },
    { name: "Human Resources", code: "HR", description: "Employee Management", type: "Administrative" },
    { name: "Finance", code: "FIN", description: "Accounts and Payroll", type: "Administrative" },
    { name: "IT & Systems", code: "IT", description: "Technical Support", type: "Technical" },
    { name: "Operations", code: "OPS", description: "Core Operations", type: "Administrative" }
];

const designations = [
    { title: "Assistant Section Officer", level: "Level 7", department: "Administration" },
    { title: "Section Officer", level: "Level 8", department: "Administration" },
    { title: "HR Executive", level: "Level 5", department: "Human Resources" },
    { title: "HR Manager", level: "Level 10", department: "Human Resources" },
    { title: "Accountant", level: "Level 6", department: "Finance" },
    { title: "Senior Accounts Officer", level: "Level 11", department: "Finance" },
    { title: "System Administrator", level: "Level 7", department: "IT & Systems" },
    { title: "IT Manager", level: "Level 11", department: "IT & Systems" }
];

const seedOrg = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Departments
        await Department.deleteMany({});
        const createdDepts = await Department.insertMany(departments);
        console.log(`Created ${createdDepts.length} departments`);

        // Designations
        await Designation.deleteMany({});

        // Map department names to IDs
        const deptMap = {};
        createdDepts.forEach(d => deptMap[d.name] = d._id);

        const designationsWithIds = designations.map(d => ({
            ...d,
            department: deptMap[d.department]
        }));

        const createdDesigs = await Designation.insertMany(designationsWithIds);
        console.log(`Created ${createdDesigs.length} designations`);

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedOrg();
