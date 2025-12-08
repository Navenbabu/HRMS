import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export default function MyGrievancesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Grievances</h1>
          <p className="text-gray-500 mt-1">Track your submitted grievances</p>
        </div>
        <Link to={ROUTES.GRIEVANCE_SUBMIT}>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Submit Grievance
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Grievance History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-gray-500">
            <p>No grievances submitted</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}