import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { payrollService } from '@/services/payroll.service';
import { PayrollRecord } from '@/types/payroll.types';
import { Loader2, PlayCircle, FileText, DollarSign } from 'lucide-react';

export default function PayrollAdminPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [payrolls, setPayrolls] = useState<PayrollRecord[]>([]);

    // Process Payroll Form State
    const [selectedMonth, setSelectedMonth] = useState('December');
    const [selectedYear, setSelectedYear] = useState('2025');
    const [processing, setProcessing] = useState(false);

    const checkPermission = () => {
        return ['admin', 'hr_admin'].includes(user?.role || '');
    };

    const fetchPayrolls = async () => {
        try {
            setLoading(true);
            const response = await payrollService.getPayslips({
                month: selectedMonth, // Optional: default to fetching current view or all? Let's fetch all initially or filter
                // Actually typically we load recent history
            });
            if (response.success) {
                setPayrolls(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch payrolls', error);
            toast.error('Failed to load payroll history');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (checkPermission()) {
            fetchPayrolls();
        }
    }, [user]);

    const handleRunPayroll = async () => {
        if (!confirm(`Are you sure you want to run payroll for ${selectedMonth} ${selectedYear}? This will calculate salaries for ALL active employees.`)) {
            return;
        }

        try {
            setProcessing(true);
            const response = await payrollService.processPayroll({
                month: selectedMonth,
                year: parseInt(selectedYear)
            });

            if (response.success) {
                toast.success(response.message);
                fetchPayrolls(); // Refresh list
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error.response?.data?.error || 'Payroll processing failed');
        } finally {
            setProcessing(false);
        }
    };

    if (!checkPermission()) {
        return <div className="p-6">Access Denied</div>;
    }

    if (loading) {
        return <div className="p-6 flex justify-center"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Payroll Management</h1>
                    <p className="text-gray-600">Run payroll and view history</p>
                </div>
            </div>

            {/* Action Card */}
            <Card className="bg-slate-50 border-blue-200">
                <CardHeader>
                    <CardTitle className="text-blue-900 flex items-center gap-2">
                        <DollarSign className="w-5 h-5" />
                        Run Payroll
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="w-full md:w-1/4">
                        <label className="text-sm font-medium mb-1 block">Month</label>
                        <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                            <SelectTrigger><SelectValue placeholder="Select Month" /></SelectTrigger>
                            <SelectContent>
                                {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => (
                                    <SelectItem key={m} value={m}>{m}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="w-full md:w-1/4">
                        <label className="text-sm font-medium mb-1 block">Year</label>
                        <Select value={selectedYear} onValueChange={setSelectedYear}>
                            <SelectTrigger><SelectValue placeholder="Select Year" /></SelectTrigger>
                            <SelectContent>
                                {['2024', '2025', '2026'].map(y => (
                                    <SelectItem key={y} value={y}>{y}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <Button
                        onClick={handleRunPayroll}
                        disabled={processing}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        {processing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <PlayCircle className="w-4 h-4 mr-2" />}
                        {processing ? 'Processing...' : 'Run Payroll'}
                    </Button>
                </CardContent>
            </Card>

            {/* History Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Payroll History</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Employee</TableHead>
                                <TableHead>Month/Year</TableHead>
                                <TableHead>Earnings</TableHead>
                                <TableHead>Deductions</TableHead>
                                <TableHead>Net Salary</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {payrolls.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                                        No payroll records found
                                    </TableCell>
                                </TableRow>
                            ) : (
                                payrolls.map((record) => (
                                    <TableRow key={record._id}>
                                        <TableCell>
                                            <div className="font-medium">{record.employee.firstName} {record.employee.lastName}</div>
                                            <div className="text-xs text-gray-500">{record.employee.employeeId}</div>
                                        </TableCell>
                                        <TableCell>{record.month} {record.year}</TableCell>
                                        <TableCell className="text-green-600">₹{record.earnings.totalEarnings.toLocaleString()}</TableCell>
                                        <TableCell className="text-red-600">₹{record.deductions.totalDeductions.toLocaleString()}</TableCell>
                                        <TableCell className="font-bold">₹{record.netSalary.toLocaleString()}</TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${record.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {record.status.toUpperCase()}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <Button variant="ghost" size="sm">
                                                <FileText className="w-4 h-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
