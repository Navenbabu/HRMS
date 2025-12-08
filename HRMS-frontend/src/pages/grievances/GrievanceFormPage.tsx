import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export default function GrievanceFormPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to={ROUTES.MY_GRIEVANCES}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Submit Grievance</h1>
          <p className="text-gray-500 mt-1">Report your concerns or issues</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Grievance Form</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-gray-500">
            <p>Grievance submission form will be implemented here</p>
            <p className="text-sm mt-2">This is a placeholder page for the MVP demo</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}