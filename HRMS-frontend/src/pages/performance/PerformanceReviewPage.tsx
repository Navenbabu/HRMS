import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PerformanceReviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Performance Review</h1>
        <p className="text-gray-500 mt-1">Conduct performance reviews for team members</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-gray-500">
            <p>No pending performance reviews</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}