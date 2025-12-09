import Notification from '../models/Notification.js';
import { notificationChannelAdapter } from './notificationChannelAdapter.js';
import Employee from '../models/Employee.js';
import User from '../models/User.js';

export const createNotificationForUser = async (userId, payload) => {
  try {
    const notification = await Notification.create({
      user: userId,
      ...payload
    });

    // Fire-and-forget channel adapter (email / push) – no-op for now.
    try {
      await notificationChannelAdapter.sendEmailNotification(notification);
      await notificationChannelAdapter.sendPushNotification(notification);
    } catch (channelError) {
      // Log and ignore channel errors – should not affect main flow.
      console.error('Notification channel error:', channelError);
    }

    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error);
    return null;
  }
};

// Helper to resolve an employee's linked user (if needed)
const findUserForEmployee = async (employeeId) => {
  const employee = await Employee.findById(employeeId).select('_id user');
  if (!employee || !employee.user) {
    return null;
  }
  const user = await User.findById(employee.user).select('_id');
  return user || null;
};

export const notifyClaimStatusChange = async (claim, action) => {
  const userId = claim.user || (await (async () => {
    const user = await findUserForEmployee(claim.employee);
    return user?._id;
  })());

  if (!userId) return;

  let title = 'Claim update';
  let message = `Your claim ${claim.claimNumber || ''} has been updated.`;

  if (action === 'approved') {
    title = 'Claim approved';
    message = `Your claim ${claim.claimNumber || ''} has been approved.`;
  } else if (action === 'rejected') {
    title = 'Claim rejected';
    message = `Your claim ${claim.claimNumber || ''} has been rejected.`;
  } else if (action === 'paid') {
    title = 'Claim paid';
    message = `Your claim ${claim.claimNumber || ''} has been marked as paid.`;
  }

  await createNotificationForUser(userId, {
    type: 'CLAIM',
    title,
    message,
    entityType: 'CLAIM',
    entityId: claim._id.toString()
  });
};

export const notifyLeaveStatusChange = async (leave, action) => {
  const user = await findUserForEmployee(leave.employee);
  if (!user?._id) return;

  let title = 'Leave update';
  let message = 'Your leave application has been updated.';

  if (action === 'approved') {
    title = 'Leave approved';
    message = `Your leave from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} has been approved.`;
  } else if (action === 'rejected') {
    title = 'Leave rejected';
    message = `Your leave from ${leave.startDate.toDateString()} to ${leave.endDate.toDateString()} has been rejected.`;
  }

  await createNotificationForUser(user._id, {
    type: 'LEAVE',
    title,
    message,
    entityType: 'LEAVE',
    entityId: leave._id.toString()
  });
};

export const notifyPayrollProcessed = async (employeeId, payroll) => {
  const user = await findUserForEmployee(employeeId);
  if (!user?._id) return;

  const title = 'Payroll processed';
  const message = `Your payslip for ${payroll.month} ${payroll.year} is now available.`;

  await createNotificationForUser(user._id, {
    type: 'PAYROLL',
    title,
    message,
    entityType: 'PAYROLL',
    entityId: payroll._id.toString()
  });
};

// Helpers to target manager and admins for submissions
const getAdminUserIds = async () => {
  const admins = await User.find({ role: { $in: ['admin', 'hr_admin'] }, isActive: true }).select('_id');
  return admins.map((a) => a._id.toString());
};

export const notifyClaimSubmitted = async (claim, employeeDoc) => {
  const employee = employeeDoc || (await Employee.findById(claim.employee).select('reportingManager user'));
  if (!employee) return;

  const targets = new Set();

  // Manager
  if (employee.reportingManager) {
    targets.add(employee.reportingManager.toString());
  }

  // Admins/HR admins
  const adminIds = await getAdminUserIds();
  adminIds.forEach((id) => targets.add(id));

  const title = 'New claim submitted';
  const message = `A new claim ${claim.claimNumber || ''} has been submitted and is awaiting approval.`;

  await Promise.all(
    Array.from(targets).map((userId) =>
      createNotificationForUser(userId, {
        type: 'CLAIM',
        title,
        message,
        entityType: 'CLAIM',
        entityId: claim._id.toString()
      })
    )
  );
};

export const notifyLeaveSubmitted = async (leave, employeeDoc) => {
  const employee = employeeDoc || (await Employee.findById(leave.employee).select('reportingManager'));
  if (!employee) return;

  const targets = new Set();

  if (employee.reportingManager) {
    targets.add(employee.reportingManager.toString());
  }

  const adminIds = await getAdminUserIds();
  adminIds.forEach((id) => targets.add(id));

  const title = 'New leave request';
  const message = `A leave request (${leave.leaveType}) has been submitted and is awaiting approval.`;

  await Promise.all(
    Array.from(targets).map((userId) =>
      createNotificationForUser(userId, {
        type: 'LEAVE',
        title,
        message,
        entityType: 'LEAVE',
        entityId: leave._id.toString()
      })
    )
  );
};


