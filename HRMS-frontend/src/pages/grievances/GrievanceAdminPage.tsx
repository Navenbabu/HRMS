import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function GrievanceAdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Grievance Administration</h1>
        <p className="text-gray-500 mt-1">Manage and respond to employee grievances</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Grievances</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-gray-500">
            <p>No grievances to review</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}