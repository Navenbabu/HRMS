import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Grade from '../models/Grade.js';

dotenv.config();

const indianGrades = [
    // Group C
    {
        name: "Level 1",
        level: 1,
        group: "C",
        minSalary: 18000,
        maxSalary: 56900,
        defaultSalaryStructure: {
            baseSalary: 18000,
            da: 9000, // 50%
            hra: 4320, // 24%
            specialAllowance: 1350 + 675, // TA + DA on TA
            providentFund: 2700, // NPS 10% of Basic+DA approx
            professionalTax: 200
        }
    },
    {
        name: "Level 2",
        level: 2,
        group: "C",
        minSalary: 19900,
        maxSalary: 63200,
        defaultSalaryStructure: {
            baseSalary: 19900,
            da: 9950,
            hra: 4776,
            specialAllowance: 1350 + 675,
            providentFund: 2985,
            professionalTax: 200
        }
    },
    {
        name: "Level 4",
        level: 4,
        group: "C",
        minSalary: 25500,
        maxSalary: 81100,
        defaultSalaryStructure: {
            baseSalary: 25500,
            da: 12750,
            hra: 6120,
            specialAllowance: 3600 + 1800, // TA jump
            providentFund: 3825,
            professionalTax: 200
        }
    },
    // Group B
    {
        name: "Level 6",
        level: 6,
        group: "B",
        minSalary: 35400,
        maxSalary: 112400,
        defaultSalaryStructure: {
            baseSalary: 35400,
            da: 17700,
            hra: 8496,
            specialAllowance: 3600 + 1800,
            providentFund: 5310,
            professionalTax: 200
        }
    },
    {
        name: "Level 7",
        level: 7,
        group: "B",
        minSalary: 44900,
        maxSalary: 142400,
        defaultSalaryStructure: {
            baseSalary: 44900,
            da: 22450,
            hra: 10776,
            specialAllowance: 3600 + 1800,
            providentFund: 6735,
            professionalTax: 200
        }
    },
    // Group A
    {
        name: "Level 10",
        level: 10,
        group: "A",
        minSalary: 56100,
        maxSalary: 177500,
        defaultSalaryStructure: {
            baseSalary: 56100,
            da: 28050,
            hra: 13464,
            specialAllowance: 7200 + 3600, // TA jump
            providentFund: 8415,
            professionalTax: 200
        }
    },
    {
        name: "Level 12",
        level: 12,
        group: "A",
        minSalary: 78800,
        maxSalary: 209200,
        defaultSalaryStructure: {
            baseSalary: 78800,
            da: 39400,
            hra: 18912,
            specialAllowance: 7200 + 3600,
            providentFund: 11820,
            professionalTax: 200
        }
    }
];

const seedGrades = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clear existing grades (optional, but cleaner for "reset")
        await Grade.deleteMany({});
        console.log('Cleared existing grades');

        for (const grade of indianGrades) {
            await Grade.create(grade);
            console.log(`Created ${grade.name}`);
        }

        console.log('Seeding Complete');
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedGrades();
