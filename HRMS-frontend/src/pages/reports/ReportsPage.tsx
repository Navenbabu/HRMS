import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Users, Calendar, TrendingUp } from 'lucide-react';

export default function ReportsPage() {
  const reports = [
    { icon: Users, title: 'Headcount Report', description: 'Sanctioned vs working strength' },
    { icon: Calendar, title: 'Attendance Report', description: 'Monthly attendance summary' },
    { icon: FileText, title: 'Leave Report', description: 'Leave utilization analysis' },
    { icon: TrendingUp, title: 'Retirement Forecast', description: 'Upcoming retirements' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-500 mt-1">Generate and view system reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((report, index) => (
          <Card key={index}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <report.icon className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle>{report.title}</CardTitle>
                  <p className="text-sm text-gray-500">{report.description}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Button className="w-full">Generate Report</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}