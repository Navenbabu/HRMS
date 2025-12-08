// Dashboard controller - returns role-based stats
import Employee from '../models/Employee.js';
import User from '../models/User.js';

// Get dashboard stats based on user role
export const getDashboardStats = async (req, res, next) => {
    try {
        const user = req.user;

        if (user.role === 'employee') {
            // Employee stats - personal data
            const stats = {
                attendance: {
                    present: 20,
                    absent: 2,
                    late: 1,
                    percentage: 90.9,
                    thisMonth: 'December 2024'
                },
                leave: {
                    available: 12,
                    used: 8,
                    pending: 1,
                    total: 20
                },
                claims: {
                    pending: 2,
                    approved: 5,
                    rejected: 0,
                    total: 7
                },
                upcomingHolidays: [
                    { date: '2024-12-25', name: 'Christmas', daysAway: 20 },
                    { date: '2025-01-01', name: 'New Year', daysAway: 27 },
                    { date: '2025-01-26', name: 'Republic Day', daysAway: 52 }
                ],
                recentActivity: [
                    { type: 'leave', message: 'Leave approved for Dec 20-22', date: '2024-12-03' },
                    { type: 'payroll', message: 'Payslip generated for November', date: '2024-12-01' },
                    { type: 'attendance', message: 'Marked present', date: '2024-12-05' }
                ]
            };

            return res.status(200).json({
                success: true,
                data: stats
            });
        }

        // Admin stats - system-wide data
        const totalEmployees = await Employee.countDocuments({ isDeleted: false });
        const activeEmployees = await User.countDocuments({ role: 'employee', isActive: true });

        const adminStats = {
            employees: {
                total: totalEmployees,
                active: activeEmployees,
                inactive: totalEmployees - activeEmployees,
                newThisMonth: 5
            },
            attendance: {
                today: {
                    present: 140,
                    absent: 5,
                    late: 3,
                    total: totalEmployees
                },
                percentage: 95.2
            },
            pending: {
                leaves: 12,
                claims: 8,
                attendanceCorrections: 3,
                total: 23
            },
            departments: {
                total: 15,
                largestDept: 'IT Department',
                largestCount: 35
            }
        };

        return res.status(200).json({
            success: true,
            data: adminStats
        });
    } catch (error) {
        next(error);
    }
};
