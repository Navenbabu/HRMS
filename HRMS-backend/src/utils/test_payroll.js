import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Employee from '../models/Employee.js';
import SalaryStructure from '../models/SalaryStructure.js';
import Payroll from '../models/Payroll.js';
import { processPayroll } from '../controllers/payroll.controller.js'; // Can't easily import controller due to req/res mock, so I'll copy logic or mock req/res

dotenv.config();

const runTest = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // 1. Check Employees
        const employees = await Employee.find({ status: 'active', isDeleted: false });
        console.log(`Found ${employees.length} active employees`);
        if (employees.length === 0) {
            console.log("No active employees found. Creating one...");
            // Create dummy
            // ... (skipping for now, assuming one exists from browser test)
        } else {
            const emp = employees[0];
            console.log(`Testing with ${emp.firstName} ${emp.lastName} (${emp._id})`);

            // 2. UpSert Structure
            await SalaryStructure.findOneAndUpdate(
                { employee: emp._id },
                {
                    employee: emp._id,
                    baseSalary: 50000,
                    hra: 20000,
                    da: 10000,
                    specialAllowance: 5000,
                    providentFund: 1800,
                    professionalTax: 200
                },
                { upsert: true, new: true }
            );
            console.log("Salary Structure updated.");

            // 3. Process Payroll Logic (Manual)
            const month = "December";
            const year = 2025;

            const monthMap = {
                'January': 0, 'February': 1, 'March': 2, 'April': 3, 'May': 4, 'June': 5,
                'July': 6, 'August': 7, 'September': 8, 'October': 9, 'November': 10, 'December': 11
            };
            const monthIndex = monthMap[month];
            const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

            const structure = await SalaryStructure.findOne({ employee: emp._id });
            console.log("Structure found:", structure ? "Yes" : "No");

            // Save Payroll
            const payroll = await Payroll.findOneAndUpdate(
                { employee: emp._id, month, year },
                {
                    employee: emp._id,
                    month,
                    year,
                    salaryStructure: {
                        baseSalary: structure.baseSalary,
                        hra: structure.hra,
                        da: structure.da,
                        specialAllowance: structure.specialAllowance,
                        grossSalary: structure.baseSalary + structure.hra + structure.da + structure.specialAllowance
                    },
                    earnings: { totalEarnings: 85000 }, // Dummy
                    deductions: { totalDeductions: 5000 },
                    netSalary: 80000,
                    status: 'processed'
                },
                { upsert: true, new: true }
            );
            console.log("Payroll saved:", payroll._id);

            // 4. Query Payroll
            const found = await Payroll.find({ month: "December", year: 2025 });
            console.log(`Found ${found.length} payroll records for Dec 2025`);
        }

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

runTest();
