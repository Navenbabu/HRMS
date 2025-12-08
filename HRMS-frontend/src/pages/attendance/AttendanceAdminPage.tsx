import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AttendanceAdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Attendance Administration</h1>
        <p className="text-gray-500 mt-1">Manage attendance records and biometric uploads</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Attendance Admin Panel</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-gray-500">
            <p>Attendance admin features will be implemented here</p>
            <p className="text-sm mt-2">This is a placeholder page for the MVP demo</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}