import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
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
import Claim from './models/Claim.js';
import Employee from './models/Employee.js';
// import dashboardRoutes from './routes/dashboard.routes.js'; // FIXME: Causes server crash

// Import middleware
import errorMiddleware from './middleware/error.middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// API Routes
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

// Dashboard endpoint (inline to avoid import issues)
app.get('/api/dashboard/stats', authenticate, async (req, res) => {
  try {
    if (req.user?.role === 'employee') {
      const employee = await Employee.findOne({ user: req.user._id, isDeleted: false });
      if (!employee) {
        return res.json({
          success: true,
          data: {
            attendance: { present: 0, absent: 0, late: 0, percentage: 0, thisMonth: 'N/A' },
            leave: { available: 0, used: 0, pending: 0, total: 0 },
            claims: { pending: 0, approved: 0, rejected: 0, total: 0 },
            upcomingHolidays: [],
            recentActivity: []
          }
        });
      }

      const claimAgg = await Claim.aggregate([
        { $match: { employee: employee._id, isDeleted: false } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);
      const claimCounts = claimAgg.reduce((acc, cur) => {
        acc[cur._id] = cur.count;
        return acc;
      }, {});
      const claimsStats = {
        pending: claimCounts.submitted || 0,
        approved: claimCounts.approved || 0,
        rejected: claimCounts.rejected || 0,
        total: Object.values(claimCounts).reduce((sum, c) => sum + c, 0)
      };

      return res.json({
        success: true,
        data: {
          attendance: { present: 20, absent: 2, late: 1, percentage: 90.9, thisMonth: 'December 2024' },
          leave: { available: 12, used: 8, pending: 1, total: 20 },
          claims: claimsStats,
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
        }
      });
    }

    // Admin stats
    const Employee = (await import('./models/Employee.js')).default;
    const User = (await import('./models/User.js')).default;
    const totalEmployees = await Employee.countDocuments({ isDeleted: false });
    const activeEmployees = await User.countDocuments({ role: 'employee', isActive: true });
    const claimAgg = await Claim.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const claimCounts = claimAgg.reduce((acc, cur) => {
      acc[cur._id] = cur.count;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        employees: { total: totalEmployees, active: activeEmployees, inactive: totalEmployees - activeEmployees, newThisMonth: 5 },
        attendance: { today: { present: 140, absent: 5, late: 3, total: totalEmployees }, percentage: 95.2 },
        pending: { leaves: 12, claims: claimCounts.submitted || 0, attendanceCorrections: 3, total: 12 + (claimCounts.submitted || 0) + 3 },
        departments: { total: 15, largestDept: 'IT Department', largestCount: 35 }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Error handling middleware
app.use(errorMiddleware);

export default app;
