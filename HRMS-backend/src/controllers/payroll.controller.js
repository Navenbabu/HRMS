import mongoose from 'mongoose';
import Payroll from '../models/Payroll.js';
import SalaryStructure from '../models/SalaryStructure.js';
import Employee from '../models/Employee.js';
import Leave from '../models/Leave.js';
import { notifyPayrollProcessed } from '../utils/notification.helper.js';
// import Attendance from '../models/Attendance.js'; // Will integrate in next step of logic

// 1. Manage Salary Structure
export const upsertSalaryStructure = async (req, res, next) => {
  try {
    const { employeeId, ...structureData } = req.body;

    const structure = await SalaryStructure.findOneAndUpdate(
      { employee: employeeId },
      {
        employee: employeeId,
        ...structureData,
        updatedBy: req.user._id
      },
      { new: true, upsert: true }
    );

    res.status(200).json({ success: true, data: structure });
  } catch (error) {
    next(error);
  }
};

export const getSalaryStructure = async (req, res, next) => {
  try {
    const structure = await SalaryStructure.findOne({ employee: req.params.employeeId });
    if (!structure) {
      // Return default/empty if not found rather than 404 for UX
      return res.status(200).json({ success: true, data: null });
    }
    res.status(200).json({ success: true, data: structure });
  } catch (error) {
    next(error);
  }
};

// 2. Process Payroll (The Core Logic)
export const processPayroll = async (req, res, next) => {
  try {
    const { month, year, employees: specificEmployeeIds } = req.body;
    // month: "December", year: 2025

    // 1. Identify Employees to process
    let query = { status: 'active', isDeleted: false };
    if (specificEmployeeIds && specificEmployeeIds.length > 0) {
      query._id = { $in: specificEmployeeIds };
    }
    const employees = await Employee.find(query);
    const processedPayrolls = [];

    // 2. Month Details
    // 2. Month Details
    const monthMap = {
      'January': 0, 'February': 1, 'March': 2, 'April': 3, 'May': 4, 'June': 5,
      'July': 6, 'August': 7, 'September': 8, 'October': 9, 'November': 10, 'December': 11
    };
    const monthIndex = monthMap[month];

    if (monthIndex === undefined) {
      return res.status(400).json({ success: false, error: `Invalid month: ${month}` });
    }

    console.log(`Processing Payroll for ${month} ${year} (Index: ${monthIndex})`);

    // Check Date validity
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    console.log(`Days in month: ${daysInMonth}`);

    for (const emp of employees) {
      console.log(`Checking employee: ${emp.firstName} (${emp._id})`);
      // A. Get Salary Structure
      let structure = await SalaryStructure.findOne({ employee: emp._id });

      // Fallback to Grade Structure if individual structure not found
      if (!structure && emp.grade) {
        const grade = await mongoose.model('Grade').findById(emp.grade);
        if (grade && grade.defaultSalaryStructure) {
          console.log(`Using Grade salary for ${emp.firstName}: ${grade.name}`);
          structure = {
            ...grade.defaultSalaryStructure.toObject(),
            employee: emp._id
          };
        }
      }

      if (!structure) {
        console.warn(`No salary structure for ${emp.firstName} (${emp._id})`);
        continue; // Skip if no salary defined
      }
      console.log(`Found structure for ${emp.firstName}: Base ${structure.baseSalary}`);

      // B. Calculate Attendance / Payable Days
      // For now, defaulting to FULL Attendance minus UNPAID LEAVES
      // TODO: Fetch from Attendance Model for 'Present' (+ Weekends logic)

      // Get Unpaid Leaves in this month
      const startDate = new Date(year, monthIndex, 1);
      const endDate = new Date(year, monthIndex + 1, 0);

      const unpaidLeaves = await Leave.find({
        employee: emp._id,
        status: 'approved',
        leaveType: 'unpaid',
        $or: [
          { startDate: { $gte: startDate, $lte: endDate } },
          { endDate: { $gte: startDate, $lte: endDate } }
        ]
      });

      // Calculate overlap days for unpaid leaves
      let unpaidDaysCount = 0;
      unpaidLeaves.forEach(leave => {
        // Simple overlap logic (assuming strict boundaries for now or leave split)
        // For MVP, just taking leave.days if contained.
        unpaidDaysCount += leave.days;
      });

      const payableDays = Math.max(0, daysInMonth - unpaidDaysCount);
      const lopFactor = payableDays / daysInMonth; // Loss of Pay Factor

      // C. Calculate Earnings (Pro-rata)
      const earnings = {
        basic: Math.round(structure.baseSalary * lopFactor),
        hra: Math.round(structure.hra * lopFactor),
        da: Math.round(structure.da * lopFactor),
        special: Math.round(structure.specialAllowance * lopFactor),
        bonus: 0,
        totalEarnings: 0
      };
      earnings.totalEarnings = earnings.basic + earnings.hra + earnings.da + earnings.special;

      // D. Calculate Deductions
      // PF: 12% of Basic (Example rule)
      const pfDeduction = Math.round(earnings.basic * 0.12);
      // Tax: Flat 10% if > 50000 (Example rule)
      const taxDeduction = earnings.totalEarnings > 50000 ? Math.round(earnings.totalEarnings * 0.10) : 0;

      const deductions = {
        pf: pfDeduction,
        professionalTax: 200, // Fixed
        tax: taxDeduction,
        unpaidLeaveDeduction: 0, // Already handled by reducing earnings (LOP), but could be explicit
        other: 0,
        totalDeductions: 0
      };
      deductions.totalDeductions = deductions.pf + deductions.professionalTax + deductions.tax;

      const netSalary = earnings.totalEarnings - deductions.totalDeductions;

      // E. Save Payroll Record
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
          attendance: {
            totalDays: daysInMonth,
            presentDays: payableDays, // Approximation
            paidLeaveDays: 0,
            unpaidLeaveDays: unpaidDaysCount,
            payableDays: payableDays
          },
          earnings,
          deductions,
          netSalary,
          status: 'processed',
          processedBy: req.user._id
        },
        { new: true, upsert: true }
      );

      processedPayrolls.push(payroll);

      // Optional: notify employee that payroll has been processed for them
      notifyPayrollProcessed(emp._id, payroll).catch((err) =>
        console.error('Failed to send payroll processed notification:', err)
      );
    }

    res.status(200).json({
      success: true,
      count: processedPayrolls.length,
      data: processedPayrolls,
      message: `Payroll processed for ${processedPayrolls.length} employees`
    });

  } catch (error) {
    next(error);
  }
};

// 3. Get Payslips
export const getPayslips = async (req, res, next) => {
  try {
    const query = {};
    if (req.user.role === 'employee') {
      query.employee = req.user.employee;
    } else if (req.query.employeeId) {
      query.employee = req.query.employeeId;
    }

    if (req.query.month) query.month = req.query.month;
    if (req.query.year) query.year = req.query.year;

    const payrolls = await Payroll.find(query)
      .populate('employee', 'firstName lastName employeeId department designation')
      .sort({ year: -1, month: -1 }); // Need logic to sort month string properly, or use numeric month

    res.status(200).json({ success: true, data: payrolls });
  } catch (error) {
    next(error);
  }
};
