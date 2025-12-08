import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { payrollService } from '@/services/payroll.service';
import { PayrollRecord } from '@/types/payroll.types';
import { FileText, Loader2, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function MyPayslipsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [payslips, setPayslips] = useState<PayrollRecord[]>([]);

  useEffect(() => {
    const fetchPayslips = async () => {
      try {
        if (user?.employee) {
          const response = await payrollService.getPayslips(); // Service auto-adds employee check if role is employee or we pass it
          if (response.success) {
            setPayslips(response.data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch payslips', error);
        toast.error('Failed to load payslips');
      } finally {
        setLoading(false);
      }
    };

    fetchPayslips();
  }, [user]);

  if (loading) {
    return <div className="p-6 flex justify-center"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Payslips</h1>
        <p className="text-gray-600">View and download your salary slips</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payslip History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month/Year</TableHead>
                <TableHead>Gross Earning</TableHead>
                <TableHead>Total Deductions</TableHead>
                <TableHead>Net Salary</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payslips.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                    No payslips generated yet.
                  </TableCell>
                </TableRow>
              ) : (
                payslips.map((slip) => (
                  <TableRow key={slip._id}>
                    <TableCell className="font-medium">{slip.month} {slip.year}</TableCell>
                    <TableCell className="text-green-600">₹{slip.earnings.totalEarnings.toLocaleString()}</TableCell>
                    <TableCell className="text-red-600">₹{slip.deductions.totalDeductions.toLocaleString()}</TableCell>
                    <TableCell className="font-bold">₹{slip.netSalary.toLocaleString()}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${slip.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                        {slip.status.toUpperCase()}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Download className="w-4 h-4" /> Download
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