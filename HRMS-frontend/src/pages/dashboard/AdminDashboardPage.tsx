import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { StatCard } from '@/components/dashboard/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import attendanceService from '@/services/attendance.service';
import { leaveService } from '@/services/leave.service';
import { claimService } from '@/services/claim.service';
import { Users, Calendar, FileText, DollarSign, AlertCircle, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';

export default function AdminDashboardPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Fetch REAL attendance summary (returns admin stats for admin users)
                const attendanceData = await attendanceService.getAttendanceSummary();
                // Fetch REAL leave stats (pending counts etc)
                const leaveData = await leaveService.getLeaveStats();

                // Fetch claims to derive pending stats
                const claimsResp = await claimService.getClaims({ status: 'submitted' });
                const pendingClaims = (claimsResp.data || []).length;

                // Merge data
                setStats({
                    ...attendanceData,
                    pending: {
                        ...attendanceData.pending,
                        leaves: leaveData.data.pending.leaves,
                        claims: pendingClaims
                    }
                });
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
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold">Dashboard Overview</h1>
                <p className="text-gray-600 mt-1">System-wide statistics and pending approvals</p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Employees"
                    value={stats?.employees?.total || 0}
                    icon={Users}
                    subtitle={`${stats?.employees?.active || 0} active employees`}
                    color="blue"
                    trend={{ value: 5, isPositive: true }}
                    onClick={() => navigate(ROUTES.EMPLOYEES)}
                />
                <StatCard
                    title="Today's Attendance"
                    value={`${stats?.attendance?.today?.present || 0}/${stats?.attendance?.today?.total || 0}`}
                    icon={Calendar}
                    subtitle={`${stats?.attendance?.percentage || 0}% present`}
                    color="green"
                    onClick={() => navigate(ROUTES.TEAM_ATTENDANCE)}
                />
                <StatCard
                    title="Pending Leave Requests"
                    value={stats?.pending?.leaves || 0}
                    icon={FileText}
                    subtitle="Require your approval"
                    color="orange"
                    onClick={() => navigate(ROUTES.LEAVE_APPROVAL)}
                />
                <StatCard
                    title="Pending Claims"
                    value={stats?.pending?.claims || 0}
                    icon={DollarSign}
                    subtitle="Awaiting review"
                    color="purple"
                    onClick={() => navigate(ROUTES.CLAIMS_APPROVALS)}
                />
            </div>

            {/* Pending Approvals */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Pending Approvals</CardTitle>
                    <AlertCircle className="w-5 h-5 text-orange-500" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                        onClick={() => navigate(ROUTES.LEAVE_APPROVAL)}>
                        <div className="flex items-center space-x-3">
                            <FileText className="w-5 h-5 text-blue-600" />
                            <div>
                                <p className="font-medium">Leave Requests</p>
                                <p className="text-sm text-gray-600">{stats?.pending?.leaves || 0} pending requests</p>
                            </div>
                        </div>
                        <Button size="sm" variant="outline">Review</Button>
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                        onClick={() => navigate(ROUTES.CLAIMS_ADMIN)}>
                        <div className="flex items-center space-x-3">
                            <DollarSign className="w-5 h-5 text-green-600" />
                            <div>
                                <p className="font-medium">Expense Claims</p>
                                <p className="text-sm text-gray-600">{stats?.pending?.claims || 0} pending claims</p>
                            </div>
                        </div>
                        <Button size="sm" variant="outline">Review</Button>
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                        onClick={() => navigate(ROUTES.ATTENDANCE_ADMIN)}>
                        <div className="flex items-center space-x-3">
                            <Calendar className="w-5 h-5 text-orange-600" />
                            <div>
                                <p className="font-medium">Attendance Corrections</p>
                                <p className="text-sm text-gray-600">{stats?.pending?.attendanceCorrections || 0} corrections</p>
                            </div>
                        </div>
                        <Button size="sm" variant="outline">Review</Button>
                    </div>
                </CardContent>
            </Card>

            {/* Department Stats */}
            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Department Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-sm">Total Departments</span>
                                <span className="font-bold">{stats?.departments?.total || 0}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm">Largest Department</span>
                                <span className="font-bold">{stats?.departments?.largestDept || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm">Employee Count</span>
                                <span className="font-bold">{stats?.departments?.largestCount || 0}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Quick Stats</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div className="flex justify-between items-center">
                            <span className="text-sm">New Employees (This Month)</span>
                            <span className="font-bold text-green-600">+{stats?.employees?.newThisMonth || 0}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm">Total Pending Approvals</span>
                            <span className="font-bold text-orange-600">{stats?.pending?.total || 0}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm">Attendance Rate</span>
                            <span className="font-bold text-blue-600">{stats?.attendance?.percentage || 0}%</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
