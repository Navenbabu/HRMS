import Attendance from '../models/Attendance.js';
import AttendanceCorrection from '../models/AttendanceCorrection.js';
import Employee from '../models/Employee.js';
import User from '../models/User.js';

// Check-in (mark attendance)
export const checkIn = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { location } = req.body;

    // Get today's date (start of day)
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if already checked in today
    const existingAttendance = await Attendance.findOne({
      user: userId,
      date: today
    });

    if (existingAttendance) {
      return res.status(400).json({
        success: false,
        error: 'Already checked in today'
      });
    }

    // Find employee record
    const user = await User.findById(userId).populate('employee');
    if (!user || !user.employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee record not found'
      });
    }

    // Create attendance record
    const attendance = await Attendance.create({
      employee: user.employee._id,
      user: userId,
      date: today,
      checkInTime: new Date(),
      location: location || {},
      isManualEntry: false
    });

    res.status(201).json({
      success: true,
      message: 'Checked in successfully',
      data: {
        checkInTime: attendance.checkInTime,
        status: attendance.status,
        date: attendance.date
      }
    });
  } catch (error) {
    next(error);
  }
};

// Check-out
export const checkOut = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { location } = req.body;

    // Get today's date
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find today's attendance
    const attendance = await Attendance.findOne({
      user: userId,
      date: today
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        error: 'No check-in found for today. Please check-in first.'
      });
    }

    if (attendance.checkOutTime) {
      return res.status(400).json({
        success: false,
        error: 'Already checked out today'
      });
    }

    // Update with check-out time
    attendance.checkOutTime = new Date();
    if (location) {
      attendance.location = { ...attendance.location, ...location };
    }
    await attendance.save(); // This will trigger pre-save hook to calculate working hours

    res.status(200).json({
      success: true,
      message: 'Checked out successfully',
      data: {
        checkInTime: attendance.checkInTime,
        checkOutTime: attendance.checkOutTime,
        workingHours: attendance.workingHours,
        status: attendance.status
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get my attendance for a specific month
export const getMyAttendance = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { month = new Date().getMonth() + 1, year = new Date().getFullYear() } = req.query;

    // Create date range for the month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    // Get all attendance records for the month
    const records = await Attendance.find({
      user: userId,
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: -1 });

    // Calculate summary
    const totalDays = records.length;
    const present = records.filter(r => r.status === 'present').length;
    const late = records.filter(r => r.status === 'late').length;
    const absent = records.filter(r => r.status === 'absent').length;
    const totalWorkingHours = records.reduce((sum, r) => sum + (r.workingHours || 0), 0);

    // Calculate working days in month (excluding weekends)
    const daysInMonth = new Date(year, month, 0).getDate();
    let workingDays = 0;
    for (let i = 1; i <= daysInMonth; i++) {
      const day = new Date(year, month - 1, i).getDay();
      if (day !== 0 && day !== 6) workingDays++; // Exclude Sunday (0) and Saturday (6)
    }

    const percentage = workingDays > 0 ? ((present + late) / workingDays * 100).toFixed(1) : 0;

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalDays,
          present,
          late,
          absent,
          percentage: parseFloat(percentage),
          totalWorkingHours: Math.round(totalWorkingHours * 10) / 10,
          workingDays
        },
        records
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get attendance summary (for dashboard)
export const getAttendanceSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;

    if (userRole === 'employee') {
      // Employee: return their stats for current month
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();

      const startDate = new Date(currentYear, currentMonth - 1, 1);
      const endDate = new Date(currentYear, currentMonth, 0, 23, 59, 59);

      const records = await Attendance.find({
        user: userId,
        date: { $gte: startDate, $lte: endDate }
      });

      const present = records.filter(r => r.status === 'present' || r.status === 'late').length;
      const absent = records.filter(r => r.status === 'absent').length;
      const late = records.filter(r => r.status === 'late').length;

      // Get working days
      const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
      let workingDays = 0;
      for (let i = 1; i <= daysInMonth; i++) {
        const day = new Date(currentYear, currentMonth - 1, i).getDay();
        if (day !== 0 && day !== 6) workingDays++;
      }

      const percentage = workingDays > 0 ? ((present) / workingDays * 100).toFixed(1) : 0;

      return res.status(200).json({
        success: true,
        data: {
          attendance: {
            present,
            absent,
            late,
            percentage: parseFloat(percentage),
            thisMonth: new Date().toLocaleString('default', { month: 'long', year: 'numeric' })
          }
        }
      });
    }

    // Admin: return system-wide stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayAttendance = await Attendance.find({ date: today });
    const presentToday = todayAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
    const absentToday = todayAttendance.filter(a => a.status === 'absent').length;
    const lateToday = todayAttendance.filter(a => a.status === 'late').length;

    const totalEmployees = await Employee.countDocuments({ isDeleted: false });
    const activeEmployees = await User.countDocuments({ role: 'employee', isActive: true });

    const percentage = totalEmployees > 0 ? ((presentToday / totalEmployees) * 100).toFixed(1) : 0;

    res.status(200).json({
      success: true,
      data: {
        employees: {
          total: totalEmployees,
          active: activeEmployees,
          inactive: totalEmployees - activeEmployees,
          newThisMonth: 5 // TODO: Calculate real value
        },
        attendance: {
          today: {
            present: presentToday,
            absent: absentToday,
            late: lateToday,
            total: totalEmployees
          },
          percentage: parseFloat(percentage)
        },
        pending: {
          leaves: 12, // TODO: Get from Leave model (Sprint 4)
          claims: 8,  // TODO: Get from Claims model (Sprint 7)
          attendanceCorrections: await AttendanceCorrection.countDocuments({ status: 'pending' }),
          total: 23 // TODO: Calculate real total
        },
        departments: {
          total: 15, // TODO: Get from Department model
          largestDept: 'IT Department',
          largestCount: 35
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get today's check-in status
export const getTodayStatus = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await Attendance.findOne({
      user: userId,
      date: today
    });

    res.status(200).json({
      success: true,
      data: {
        hasCheckedIn: !!attendance,
        hasCheckedOut: attendance?.checkOutTime ? true : false,
        attendance: attendance || null
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get team attendance (for managers/admins)
export const getTeamAttendance = async (req, res, next) => {
  try {
    const { date } = req.query;
    const userRole = req.user.role;

    // Parse date or use today
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    // Get all attendance for the date
    const attendanceRecords = await Attendance.find({ date: targetDate })
      .populate({
        path: 'employee',
        select: 'firstName lastName employeeId department',
        populate: {
          path: 'department',
          select: 'name'
        }
      })
      .populate('user', 'email')
      .sort({ checkInTime: 1 });

    // Get all employees to find who's absent
    const allEmployees = await Employee.find({ isDeleted: false })
      .populate('department', 'name')
      .populate('user', 'email');

    // Create a map of employees who have attendance
    const attendedEmployeeIds = new Set(
      attendanceRecords.map(a => a.employee._id.toString())
    );

    // Build response with present, late, and absent employees
    const teamAttendance = [];

    // Add employees with attendance records
    attendanceRecords.forEach(record => {
      if (record.employee) {
        teamAttendance.push({
          employeeId: record.employee.employeeId,
          name: `${record.employee.firstName} ${record.employee.lastName}`,
          email: record.user?.email,
          department: record.employee.department?.name || 'N/A',
          checkInTime: record.checkInTime,
          checkOutTime: record.checkOutTime,
          status: record.status,
          workingHours: record.workingHours || 0,
          remarks: record.remarks
        });
      }
    });

    // Add absent employees
    allEmployees.forEach(employee => {
      if (!attendedEmployeeIds.has(employee._id.toString())) {
        teamAttendance.push({
          employeeId: employee.employeeId,
          name: `${employee.firstName} ${employee.lastName}`,
          email: employee.user?.email,
          department: employee.department?.name || 'N/A',
          checkInTime: null,
          checkOutTime: null,
          status: 'absent',
          workingHours: 0,
          remarks: 'Not marked'
        });
      }
    });

    // Calculate summary
    const summary = {
      total: teamAttendance.length,
      present: teamAttendance.filter(a => a.status === 'present').length,
      late: teamAttendance.filter(a => a.status === 'late').length,
      absent: teamAttendance.filter(a => a.status === 'absent').length,
      date: targetDate.toISOString().split('T')[0]
    };

    res.status(200).json({
      success: true,
      data: {
        summary,
        attendance: teamAttendance
      }
    });
  } catch (error) {
    next(error);
  }
};
