import Leave from '../models/Leave.js';
import LeaveBalance from '../models/LeaveBalance.js';
import Employee from '../models/Employee.js';
import { notifyLeaveStatusChange, notifyLeaveSubmitted } from '../utils/notification.helper.js';

// Get leave applications
// Get leave applications
export const getLeaves = async (req, res, next) => {
  try {
    const { status, startDate, endDate, employeeId } = req.query;
    const query = {};

    // If regular employee, only show their own leaves
    if (req.user.role === 'employee') {
      if (!req.user.employee) {
        return res.status(400).json({ success: false, error: 'User is not linked to an employee record' });
      }
      query.employee = req.user.employee;
    } else if (employeeId) {
      // Admin/Manager can query specific employee
      query.employee = employeeId;
    }

    if (status) query.status = status;
    if (startDate && endDate) {
      query.startDate = { $gte: new Date(startDate) };
      query.endDate = { $lte: new Date(endDate) };
    }

    const leaves = await Leave.find(query)
      .populate('employee', 'firstName lastName employeeId')
      .populate('approvedBy', 'username')
      .sort({ appliedDate: -1 });

    res.status(200).json({
      success: true,
      data: { leaves }
    });
  } catch (error) {
    next(error);
  }
};

export const getLeavesApprovals = async (req, res, next) => {
  try {
    const { status = 'pending' } = req.query;
    const query = { status };

    if (req.user.role === 'manager') {
      const team = await Employee.find({ reportingManager: req.user._id, isDeleted: false }).select('_id');
      const teamIds = team.map((e) => e._id);
      query.employee = { $in: teamIds.length ? teamIds : [null] };
    }

    const leaves = await Leave.find(query)
      .populate('employee', 'firstName lastName employeeId reportingManager')
      .populate('approvedBy', 'username')
      .sort({ appliedDate: -1 });

    res.status(200).json({ success: true, data: { leaves } });
  } catch (error) {
    next(error);
  }
};

export const getLeavesAdmin = async (req, res, next) => {
  try {
    const { status, startDate, endDate, employeeId } = req.query;
    const query = {};

    if (status) query.status = status;
    if (employeeId) query.employee = employeeId;
    if (startDate && endDate) {
      query.startDate = { $gte: new Date(startDate) };
      query.endDate = { $lte: new Date(endDate) };
    }

    const leaves = await Leave.find(query)
      .populate('employee', 'firstName lastName employeeId reportingManager')
      .populate('approvedBy', 'username')
      .sort({ appliedDate: -1 });

    res.status(200).json({ success: true, data: { leaves } });
  } catch (error) {
    next(error);
  }
};

// Apply for leave
export const applyLeave = async (req, res, next) => {
  try {
    // Determine employee ID
    let employeeId = req.body.employee;

    if (req.user.role === 'employee') {
      if (!req.user.employee) {
        return res.status(400).json({ success: false, error: 'User is not linked to an employee record' });
      }
      employeeId = req.user.employee;
    } else if (!employeeId && req.user.employee) {
      // If admin/manager applies for self
      employeeId = req.user.employee;
    }

    if (!employeeId) {
      return res.status(400).json({ success: false, error: 'Employee ID is required' });
    }

    // Calculate days
    const start = new Date(req.body.startDate);
    const end = new Date(req.body.endDate);
    const diffTime = Math.abs(end - start);
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    // Check Balance and Gender
    const year = start.getFullYear();
    let balance = await LeaveBalance.findOne({ employee: employeeId, year });

    // If balance doesn't exist, try to create it (reuse logic or just Fetch employee)
    if (!balance) {
      // ... Similar to getLeaveBalance logic, but for now let's assume getLeaveBalance is called at least once or implement a helper
      // For quick fix, let's fetch employee to check gender
      const emp = await Employee.findById(employeeId);
      if (!emp) return res.status(404).json({ success: false, error: 'Employee not found' });

      const isFemale = emp.gender === 'female';
      const isMale = emp.gender === 'male';

      balance = await LeaveBalance.create({
        employee: employeeId,
        year,
        leaveBalances: [
          { leaveType: 'casual', total: 12, used: 0, remaining: 12 },
          { leaveType: 'sick', total: 10, used: 0, remaining: 10 },
          { leaveType: 'earned', total: 15, used: 0, remaining: 15 },
          { leaveType: 'unpaid', total: 365, used: 0, remaining: 365 },
          { leaveType: 'special', total: 10, used: 0, remaining: 10 },
          { leaveType: 'maternity', total: isFemale ? 180 : 0, used: 0, remaining: isFemale ? 180 : 0 },
          { leaveType: 'paternity', total: isMale ? 30 : 0, used: 0, remaining: isMale ? 30 : 0 }
        ]
      });
    }

    // Self-Healing in applyLeave: Ensure all types exist before checking
    // This handles cases where user applies without visiting dashboard or if getLeaveBalance didn't trigger
    if (balance) {
      let needsUpdate = false;

      // 1. Ensure all types exist
      const requiredTypes = ['casual', 'sick', 'earned', 'unpaid', 'special', 'maternity', 'paternity'];
      // We need gender to set correct defaults if adding from scratch, but for simple 'special' backfill
      // we can default to 0 for gendered ones if we don't want to re-fetch employee.
      // However, correct logic should fetch employee if missing to be safe.

      // Check if we need to fetch employee (optimize: only if healing needed)
      const missingTypes = requiredTypes.filter(t => !balance.leaveBalances.find(b => b.leaveType === t));

      if (missingTypes.length > 0) {
        const emp = await Employee.findById(employeeId);
        if (emp) {
          const isFemale = emp.gender === 'female';
          const isMale = emp.gender === 'male';
          const defaults = {
            'casual': 12, 'sick': 10, 'earned': 15, 'unpaid': 365, 'special': 10,
            'maternity': isFemale ? 180 : 0,
            'paternity': isMale ? 30 : 0
          };

          missingTypes.forEach(type => {
            balance.leaveBalances.push({
              leaveType: type,
              total: defaults[type],
              used: 0,
              remaining: defaults[type]
            });
          });
          needsUpdate = true;
        }
      }

      if (needsUpdate) {
        await balance.save();
      }
    }

    const balanceItem = balance.leaveBalances.find(b => b.leaveType === req.body.leaveType);
    if (!balanceItem) {
      return res.status(400).json({ success: false, error: 'Invalid leave type' });
    }

    if (balanceItem.total === 0) {
      return res.status(400).json({ success: false, error: `You are not eligible for ${req.body.leaveType} leave.` });
    }

    if (balanceItem.remaining < days && req.body.leaveType !== 'unpaid') {
      return res.status(400).json({ success: false, error: `Insufficient leave balance. You have ${balanceItem.remaining} days remaining.` });
    }

    const leave = await Leave.create({
      ...req.body,
      employee: employeeId,
      days,
      status: 'pending' // Force status to pending on new application
    });

    // Notify manager/admins of new leave request
    const employee = await Employee.findById(employeeId).select('reportingManager');
    notifyLeaveSubmitted(leave, employee).catch((err) =>
      console.error('Failed to send leave submission notification:', err)
    );

    res.status(201).json({
      success: true,
      data: leave,
      message: 'Leave application submitted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Approve/Reject leave
export const updateLeaveStatus = async (req, res, next) => {
  try {
    const { status, remarks } = req.body;

    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      {
        status,
        remarks,
        approvedBy: req.user._id,
        approvedDate: new Date()
      },
      { new: true }
    );

    if (!leave) {
      return res.status(404).json({
        success: false,
        error: 'Leave application not found'
      });
    }

    // Update leave balance if approved
    if (status === 'approved') {
      const year = new Date(leave.startDate).getFullYear();
      await LeaveBalance.findOneAndUpdate(
        { employee: leave.employee, year },
        {
          $inc: {
            'leaveBalances.$[elem].used': leave.days,
            'leaveBalances.$[elem].remaining': -leave.days
          }
        },
        {
          arrayFilters: [{ 'elem.leaveType': leave.leaveType }],
          new: true
        }
      );
    }

    // Fire notification for approved / rejected statuses
    if (status === 'approved' || status === 'rejected') {
      notifyLeaveStatusChange(leave, status).catch((err) =>
        console.error('Failed to send leave status notification:', err)
      );
    }

    res.status(200).json({
      success: true,
      data: leave,
      message: `Leave ${status} successfully`
    });
  } catch (error) {
    next(error);
  }
};

// Get leave balance
export const getLeaveBalance = async (req, res, next) => {
  try {
    let targetEmployeeId = req.params.employeeId;

    // Security check
    if (req.user.role === 'employee') {
      if (req.user.employee.toString() !== targetEmployeeId) {
        return res.status(403).json({ success: false, error: 'Unauthorized to view other balances' });
      }
    }

    const year = new Date().getFullYear();

    let balance = await LeaveBalance.findOne({
      employee: targetEmployeeId,
      year
    });

    // Create default balance if not exists
    if (!balance) {
      // Fetch employee to check gender
      const employee = await Employee.findById(targetEmployeeId);
      if (!employee) {
        return res.status(404).json({ success: false, error: 'Employee not found' });
      }

      const isFemale = employee.gender === 'female';
      const isMale = employee.gender === 'male';

      // Create default balance
      balance = await LeaveBalance.create({
        employee: targetEmployeeId,
        year,
        leaveBalances: [
          { leaveType: 'casual', total: 12, used: 0, remaining: 12 },
          { leaveType: 'sick', total: 10, used: 0, remaining: 10 },
          { leaveType: 'earned', total: 15, used: 0, remaining: 15 },
          { leaveType: 'unpaid', total: 365, used: 0, remaining: 365 },
          { leaveType: 'special', total: 10, used: 0, remaining: 10 },
          { leaveType: 'maternity', total: isFemale ? 180 : 0, used: 0, remaining: isFemale ? 180 : 0 },
          { leaveType: 'paternity', total: isMale ? 30 : 0, used: 0, remaining: isMale ? 30 : 0 }
        ]
      });
    } else {
      // Self-Healing
      const employee = await Employee.findById(targetEmployeeId);
      if (employee) {
        const isFemale = employee.gender === 'female';
        const isMale = employee.gender === 'male';
        let needsUpdate = false;

        // 1. Ensure all required types exist
        const requiredTypes = ['casual', 'sick', 'earned', 'unpaid', 'special', 'maternity', 'paternity'];
        const defaults = {
          'casual': 12, 'sick': 10, 'earned': 15, 'unpaid': 365, 'special': 10,
          'maternity': isFemale ? 180 : 0,
          'paternity': isMale ? 30 : 0
        };

        requiredTypes.forEach(type => {
          const exists = balance.leaveBalances.find(b => b.leaveType === type);
          if (!exists) {
            balance.leaveBalances.push({
              leaveType: type,
              total: defaults[type],
              used: 0,
              remaining: defaults[type]
            });
            needsUpdate = true;
          }
        });

        // 2. Validate Gender Rules for existing types
        balance.leaveBalances = balance.leaveBalances.map(b => {
          if (b.leaveType === 'maternity' && !isFemale && b.total > 0) {
            needsUpdate = true;
            return { ...b.toObject(), total: 0, remaining: 0 };
          }
          if (b.leaveType === 'paternity' && !isMale && b.total > 0) {
            needsUpdate = true;
            return { ...b.toObject(), total: 0, remaining: 0 };
          }
          if (b.leaveType === 'maternity' && isFemale && b.total === 0) {
            needsUpdate = true;
            return { ...b.toObject(), total: 180, remaining: 180 };
          }
          if (b.leaveType === 'paternity' && isMale && b.total === 0) {
            needsUpdate = true;
            return { ...b.toObject(), total: 30, remaining: 30 };
          }
          return b;
        });

        if (needsUpdate) {
          await balance.save();
        }
      }
    }

    res.status(200).json({
      success: true,
      data: {
        employeeId: targetEmployeeId,
        leaveBalances: balance.leaveBalances,
        year: balance.year
      }
    });
  } catch (error) {
    next(error);
  }
};

// Cancel leave
export const cancelLeave = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ success: false, error: 'Leave application not found' });
    }

    if (leave.status === 'cancelled') {
      return res.status(400).json({ success: false, error: 'Leave is already cancelled' });
    }

    // If approved, refund the balance
    if (leave.status === 'approved') {
      const year = new Date(leave.startDate).getFullYear();
      await LeaveBalance.findOneAndUpdate(
        { employee: leave.employee, year },
        {
          $inc: {
            'leaveBalances.$[elem].used': -leave.days,
            'leaveBalances.$[elem].remaining': leave.days
          }
        },
        {
          arrayFilters: [{ 'elem.leaveType': leave.leaveType }],
          new: true
        }
      );
    }

    leave.status = 'cancelled';
    await leave.save();

    res.status(200).json({
      success: true,
      message: 'Leave cancelled successfully',
      data: leave
    });
  } catch (error) {
    next(error);
  }
};

// Get leave statistics for dashboard
export const getLeaveStats = async (req, res, next) => {
  try {
    const stats = {};

    if (req.user.role === 'employee') {
      const employeeId = req.user.employee;
      const year = new Date().getFullYear();

      // 1. Get Balance
      // Reuse logic or query directly. Query is safer/faster here.
      const balance = await LeaveBalance.findOne({ employee: employeeId, year });

      let totalAvailable = 0;
      let totalUsed = 0;
      let totalQuota = 0;

      if (balance) {
        // Sum up casual, sick, earned (stat card usually aggregation)
        // Exclude unpaid/maternity/paternity from general "Available" count usually?
        // Let's sum all "standard" types: casual, sick, earned.
        const standardTypes = ['casual', 'sick', 'earned'];
        balance.leaveBalances.forEach(b => {
          if (standardTypes.includes(b.leaveType)) {
            totalQuota += b.total;
            totalUsed += b.used;
            totalAvailable += b.remaining;
          }
        });
      }

      // 2. Get Pending Count
      const pendingCount = await Leave.countDocuments({
        employee: employeeId,
        status: 'pending'
      });

      stats.leave = {
        available: totalAvailable,
        used: totalUsed,
        total: totalQuota,
        pending: pendingCount
      };

    } else {
      // ADMIN / MANAGER STATS
      // 1. Total Employees (Optional, typically handled by employee service, but good contextual stat)
      // 2. Pending Leaves (Global)
      const pendingLeaves = await Leave.countDocuments({ status: 'pending' });

      // 3. Today's Leaves
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const todayLeaves = await Leave.countDocuments({
        status: 'approved',
        startDate: { $lte: today },
        endDate: { $gte: today }
      });

      stats.pending = {
        leaves: pendingLeaves
      };
      stats.attendance = { // augmenting existing object structure
        today: {
          onLeave: todayLeaves
        }
      };
    }

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};
