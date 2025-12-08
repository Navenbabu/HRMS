import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Loader2 } from 'lucide-react';
import { organizationService, type Designation } from '@/services/organization.service';
import DesignationModal from '@/components/org/DesignationModal';
import { Badge } from '@/components/ui/badge';

export default function DesignationPage() {
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchDesignations = async () => {
    try {
      setLoading(true);
      const response = await organizationService.getDesignations();
      setDesignations(response.data);
    } catch (error) {
      console.error("Failed to fetch designations", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDesignations();
  }, []);

  // Helper to extract grade name safely since it's populated
  const getGradeName = (des: Designation) => {
    return des.grade ? des.grade.name : 'N/A';
  };

  // Helper to extract department name safely (if populated, though usually ID in simple list)
  // Note: The list API might need population or client-side mapping if we want Dept Names.
  // Ideally backend should populate department too. For now we show what we have.

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Designations</h1>
          <p className="text-gray-500 mt-1">Manage job designations and mapped pay grades</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Designation
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b text-sm text-gray-500">
                  <th className="text-left py-3 px-4">Title</th>
                  <th className="text-left py-3 px-4">Group</th>
                  <th className="text-left py-3 px-4">Category</th>
                  <th className="text-left py-3 px-4">Pay Level (Grade)</th>
                </tr>
              </thead>
              <tbody>
                {designations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8 text-gray-500">
                      No designations found. Create one to get started.
                    </td>
                  </tr>
                ) : (
                  designations.map((des) => (
                    <tr key={des._id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">{des.title}</td>
                      <td className="py-3 px-4">
                        <Badge variant="outline">{des.group}</Badge>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{des.category}</td>
                      <td className="py-3 px-4 font-medium text-blue-600">
                        {getGradeName(des)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <DesignationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchDesignations}
      />
    </div>
  );
}