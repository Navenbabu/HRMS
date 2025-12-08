import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Employee from '../models/Employee.js';
import SalaryStructure from '../models/SalaryStructure.js';
import Payroll from '../models/Payroll.js';

dotenv.config();

const runTest = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        // 1. Find Employee
        const emp = await Employee.findOne({ status: 'active' });
        if (!emp) throw new Error("No active employee found");
        console.log(`Found Employee: ${emp.firstName}`);

        // 2. Ensure Salary Structure
        await SalaryStructure.findOneAndUpdate(
            { employee: emp._id },
            {
                employee: emp._id,
                baseSalary: 50000, hra: 20000, da: 10000,
                specialAllowance: 5000, providentFund: 1800, professionalTax: 200
            },
            { upsert: true, new: true }
        );
        console.log("Salary Structure Set.");

        // 3. Create Payroll Record (Simulating Controller Logic)
        const month = "December";
        const year = 2025;

        // Cleanup existing for clean test
        await Payroll.deleteOne({ employee: emp._id, month, year });

        const payroll = await Payroll.create({
            employee: emp._id,
            month,
            year,
            salaryStructure: { baseSalary: 50000, hra: 20000, da: 10000, specialAllowance: 5000, grossSalary: 85000 },
            attendance: { totalDays: 31, presentDays: 31, paidLeaveDays: 0, unpaidLeaveDays: 0, payableDays: 31 },
            earnings: { basic: 50000, hra: 20000, da: 10000, special: 5000, bonus: 0, totalEarnings: 85000 },
            deductions: { pf: 1800, professionalTax: 200, tax: 0, unpaidLeaveDeduction: 0, other: 0, totalDeductions: 2000 },
            netSalary: 83000,
            status: 'processed'
        });

        console.log(`SUCCESS: Created Payroll for ${month} ${year}. Net Salary: ${payroll.netSalary}`);

        process.exit(0);
    } catch (e) {
        console.error("ERROR:", e);
        process.exit(1);
    }
};

runTest();
