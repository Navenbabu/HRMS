import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play } from 'lucide-react';

export default function PayrollRunPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Payroll Run</h1>
        <p className="text-gray-500 mt-1">Process monthly payroll for all employees</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Run Payroll</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Button size="lg">
              <Play className="w-4 h-4 mr-2" />
              Process Payroll for November 2024
            </Button>
            <p className="text-sm text-gray-500 mt-4">This will process payroll for all active employees</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}