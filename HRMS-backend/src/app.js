
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';

// Import routes
import authRoutes from './routes/auth.routes.js';
import employeeRoutes from './routes/employee.routes.js';
import attendanceRoutes from './routes/attendance.routes.js';
import leaveRoutes from './routes/leave.routes.js';
import payrollRoutes from './routes/payroll.routes.js';
import performanceRoutes from './routes/performance.routes.js';
import performanceTaskRoutes from './routes/performanceTask.routes.js';
import documentRoutes from './routes/document.routes.js';
import grievanceRoutes from './routes/grievance.routes.js';
import organizationRoutes from './routes/organization.routes.js';
import claimRoutes from './routes/claim.routes.js';
import notificationRoutes from './routes/notification.routes.js';

import authenticate from './middleware/auth.middleware.js';
import errorMiddleware from './middleware/error.middleware.js';

import Claim from './models/Claim.js';
import Employee from './models/Employee.js';
import User from './models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ==========================================
// SECURITY & CORS MIDDLEWARE
// ==========================================

app.use(helmet());

const allowedOrigins = (
    process.env.FRONTEND_URL || 'http://localhost:5173'
)
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests without Origin (curl, Postman, server-to-server)
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
}));

app.use(morgan('dev'));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({
    extended: true,
    limit: '10mb',
}));

// ==========================================
// STATIC FILES
// ==========================================

app.use(
    '/uploads',
    express.static(path.join(__dirname, '../uploads'))
);

// ==========================================
// HEALTH CHECK
// ==========================================

app.get('/health', (req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;

    res.status(dbConnected ? 200 : 503).json({
        success: dbConnected,
        status: 'OK',
        message: 'HRMS Backend API is running',
        database: dbConnected ? 'Connected' : 'Disconnected',
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString(),
    });
});

// ==========================================
// API ROUTES
// ==========================================

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/payroll', payrollRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/performance-tasks', performanceTaskRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/grievances', grievanceRoutes);
app.use('/api/organization', organizationRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/notifications', notificationRoutes);

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

app.get('/api/dashboard/stats', authenticate, async (req, res, next) => {
    try {
        if (req.user?.role === 'employee') {
            const employee = await Employee.findOne({
                user: req.user._id,
                isDeleted: false,
            });

            if (!employee) {
                return res.json({
                    success: true,
                    data: {
                        attendance: {
                            present: 0,
                            absent: 0,
                            late: 0,
                            percentage: 0,
                            thisMonth: 'N/A',
                        },
                        leave: {
                            available: 0,
                            used: 0,
                            pending: 0,
                            total: 0,
                        },
                        claims: {
                            pending: 0,
                            approved: 0,
                            rejected: 0,
                            total: 0,
                        },
                        upcomingHolidays: [],
                        recentActivity: [],
                    },
                });
            }

            const claimAgg = await Claim.aggregate([
                {
                    $match: {
                        employee: employee._id,
                        isDeleted: false,
                    },
                },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                    },
                },
            ]);

            const claimCounts = claimAgg.reduce((acc, cur) => {
                acc[cur._id] = cur.count;
                return acc;
            }, {});

            const claimsStats = {
                pending: claimCounts.submitted || 0,
                approved: claimCounts.approved || 0,
                rejected: claimCounts.rejected || 0,
                total: Object.values(claimCounts).reduce(
                    (sum, count) => sum + count,
                    0
                ),
            };

            return res.json({
                success: true,
                data: {
                    // Existing placeholder dashboard data retained.
                    attendance: {
                        present: 20,
                        absent: 2,
                        late: 1,
                        percentage: 90.9,
                        thisMonth: 'December 2024',
                    },
                    leave: {
                        available: 12,
                        used: 8,
                        pending: 1,
                        total: 20,
                    },
                    claims: claimsStats,
                    upcomingHolidays: [
                        {
                            date: '2024-12-25',
                            name: 'Christmas',
                            daysAway: 20,
                        },
                        {
                            date: '2025-01-01',
                            name: 'New Year',
                            daysAway: 27,
                        },
                        {
                            date: '2025-01-26',
                            name: 'Republic Day',
                            daysAway: 52,
                        },
                    ],
                    recentActivity: [
                        {
                            type: 'leave',
                            message: 'Leave approved for Dec 20-22',
                            date: '2024-12-03',
                        },
                        {
                            type: 'payroll',
                            message: 'Payslip generated for November',
                            date: '2024-12-01',
                        },
                        {
                            type: 'attendance',
                            message: 'Marked present',
                            date: '2024-12-05',
                        },
                    ],
                },
            });
        }

        // Admin dashboard statistics
        const totalEmployees = await Employee.countDocuments({
            isDeleted: false,
        });

        const activeEmployees = await User.countDocuments({
            role: 'employee',
            isActive: true,
        });

        const claimAgg = await Claim.aggregate([
            {
                $match: {
                    isDeleted: false,
                },
            },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                },
            },
        ]);

        const claimCounts = claimAgg.reduce((acc, cur) => {
            acc[cur._id] = cur.count;
            return acc;
        }, {});

        const pendingClaims = claimCounts.submitted || 0;

        return res.json({
            success: true,
            data: {
                employees: {
                    total: totalEmployees,
                    active: activeEmployees,
                    inactive: Math.max(0, totalEmployees - activeEmployees),
                    newThisMonth: 5,
                },
                attendance: {
                    today: {
                        present: 140,
                        absent: 5,
                        late: 3,
                        total: totalEmployees,
                    },
                    percentage: 95.2,
                },
                pending: {
                    leaves: 12,
                    claims: pendingClaims,
                    attendanceCorrections: 3,
                    total: 12 + pendingClaims + 3,
                },
                departments: {
                    total: 15,
                    largestDept: 'IT Department',
                    largestCount: 35,
                },
            },
        });
    } catch (error) {
        next(error);
    }
});

// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found',
        path: req.originalUrl,
        method: req.method,
    });
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use(errorMiddleware);

export default app;
