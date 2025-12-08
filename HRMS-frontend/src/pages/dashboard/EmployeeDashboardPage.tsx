import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, FileText, DollarSign, TrendingUp, Plus, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { StatCard } from '@/components/dashboard/StatCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ROUTES } from '@/constants/routes';
import attendanceService from '@/services/attendance.service';
import { leaveService } from '@/services/leave.service';
import { claimService } from '@/services/claim.service';

export default function EmployeeDashboardPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Fetch REAL attendance data
                const attendanceData = await attendanceService.getAttendanceSummary();
                // Fetch REAL leave data
                const leaveData = await leaveService.getLeaveStats();
                // Fetch claims and derive stats
                const claimsResp = await claimService.getClaims();
                const claimCounts = (claimsResp.data || []).reduce((acc: any, claim: any) => {
                    acc[claim.status] = (acc[claim.status] || 0) + 1;
                    return acc;
                }, {});

                const claimsStats = {
                    pending: claimCounts.submitted || 0,
                    approved: claimCounts.approved || 0,
                    rejected: claimCounts.rejected || 0,
                    total: Object.values(claimCounts).reduce((sum: number, c: number) => sum + c, 0)
                };

                // Create dashboard stats with real data
                const dashboardStats = {
                    attendance: attendanceData.attendance || {
                        present: 0,
                        absent: 0,
                        late: 0,
                        percentage: 0,
                        thisMonth: new Date().toLocaleString('default', { month: 'long', year: 'numeric' })
                    },
                    // Use real leave stats
                    leave: leaveData.data.leave,
                    claims: claimsStats,
                    upcomingHolidays: [
                        { date: '2024-12-25', name: 'Christmas', daysAway: 20 },
                        { date: '2025-01-01', name: 'New Year', daysAway: 27 }
                    ],
                    recentActivity: [
                        { type: 'attendance', message: 'Checked in today', date: new Date().toISOString().split('T')[0] }
                    ]
                };

                setStats(dashboardStats);
            } catch (error) {
                console.error('Failed to fetch dashboard stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {/* Welcome Header */}
            <div>
                <h1 className="text-3xl font-bold">Welcome back, {user?.fullName || 'Employee'}!</h1>
                <p className="text-gray-600 mt-1">Here's your overview for today</p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Attendance"
                    value={`${stats?.attendance?.percentage || 0}%`}
                    icon={Calendar}
                    subtitle={`${stats?.attendance?.present || 0} present, ${stats?.attendance?.absent || 0} absent`}
                    color="blue"
                    onClick={() => navigate(ROUTES.MY_ATTENDANCE)}
                />
                <StatCard
                    title="Leave Balance"
                    value={stats?.leave?.available || 0}
                    icon={FileText}
                    subtitle={`${stats?.leave?.used || 0} used of ${stats?.leave?.total || 0}`}
                    color="green"
                    onClick={() => navigate(ROUTES.MY_LEAVE)}
                />
                <StatCard
                    title="Pending Claims"
                    value={stats?.claims?.pending || 0}
                    icon={DollarSign}
                    subtitle={`${stats?.claims?.approved || 0} approved this month`}
                    color="orange"
                    onClick={() => navigate(ROUTES.CLAIMS_MY)}
                />
                <StatCard
                    title="Upcoming Holidays"
                    value={stats?.upcomingHolidays?.length || 0}
                    icon={TrendingUp}
                    subtitle={stats?.upcomingHolidays?.[0]?.name || 'No upcoming holidays'}
                    color="purple"
                    onClick={() => navigate(ROUTES.LEAVE_HOLIDAYS)}
                />
            </div>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
                    <Button onClick={() => navigate(ROUTES.LEAVE_APPLY)} className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Apply Leave
                    </Button>
                    <Button onClick={() => navigate(ROUTES.MY_ATTENDANCE)} variant="outline" className="w-full">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Mark Attendance
                    </Button>
                    <Button onClick={() => navigate(ROUTES.MY_PAYSLIPS)} variant="outline" className="w-full">
                        <DollarSign className="w-4 h-4 mr-2" />
                        View Payslips
                    </Button>
                    <Button onClick={() => navigate(ROUTES.CLAIMS_NEW)} variant="outline" className="w-full">
                        <FileText className="w-4 h-4 mr-2" />
                        Submit Claim
                    </Button>
                </CardContent>
            </Card>

            {/* Upcoming Holidays */}
            {stats?.upcomingHolidays && stats.upcomingHolidays.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Upcoming Holidays</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {stats.upcomingHolidays.slice(0, 3).map((holiday: any, index: number) => (
                                <div key={index} className="flex items-center justify-between border-b pb-2 last:border-0">
                                    <div>
                                        <p className="font-medium">{holiday.name}</p>
                                        <p className="text-sm text-gray-600">{new Date(holiday.date).toLocaleDateString('en-IN', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric'
                                        })}</p>
                                    </div>
                                    <span className="text-sm text-gray-500">{holiday.daysAway} days away</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Recent Activity */}
            {stats?.recentActivity && stats.recentActivity.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {stats.recentActivity.map((activity: any, index: number) => (
                                <div key={index} className="flex items-start space-x-3 border-b pb-3 last:border-0">
                                    <Clock className="w-4 h-4 mt-1 text-gray-500" />
                                    <div className="flex-1">
                                        <p className="text-sm">{activity.message}</p>
                                        <p className="text-xs text-gray-500 mt-1">{new Date(activity.date).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
