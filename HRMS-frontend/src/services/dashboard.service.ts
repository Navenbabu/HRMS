import api from '@/lib/api';

interface EmployeeDashboardStats {
    attendance: {
        present: number;
        absent: number;
        late: number;
        percentage: number;
        thisMonth: string;
    };
    leave: {
        available: number;
        used: number;
        pending: number;
        total: number;
    };
    claims: {
        pending: number;
        approved: number;
        rejected: number;
        total: number;
    };
    upcomingHolidays: Array<{
        date: string;
        name: string;
        daysAway: number;
    }>;
    recentActivity: Array<{
        type: string;
        message: string;
        date: string;
    }>;
}

interface AdminDashboardStats {
    employees: {
        total: number;
        active: number;
        inactive: number;
        newThisMonth: number;
    };
    attendance: {
        today: {
            present: number;
            absent: number;
            late: number;
            total: number;
        };
        percentage: number;
    };
    pending: {
        leaves: number;
        claims: number;
        attendanceCorrections: number;
        total: number;
    };
    departments: {
        total: number;
        largestDept: string;
        largestCount: number;
    };
}

export type DashboardStats = EmployeeDashboardStats | AdminDashboardStats;

class DashboardService {
    async getDashboardStats(): Promise<DashboardStats> {
        const response = await api.get('/dashboard/stats');
        return response.data.data;
    }
}

export default new DashboardService();
