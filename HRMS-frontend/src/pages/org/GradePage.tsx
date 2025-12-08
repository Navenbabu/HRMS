import { useState, useEffect } from 'react';
import { Grade, organizationService } from '@/services/organization.service';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Edit2, Loader2 } from 'lucide-react';
import { GradeModal } from '@/components/org/GradeModal';
import { toast } from 'sonner';

export default function GradePage() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);

  const fetchGrades = async () => {
    try {
      setLoading(true);
      const res = await organizationService.getGrades();
      setGrades(res.data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load grades');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGrades();
  }, []);

  const handleEdit = (grade: Grade) => {
    setSelectedGrade(grade);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setSelectedGrade(null);
    setIsModalOpen(true);
  };

  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pay Grades</h1>
          <p className="text-gray-500 mt-1">Manage salary grades and pay scales</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="w-4 h-4 mr-2" />
          Add Grade
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {grades.length === 0 ? (
          <div className="col-span-2 text-center py-12 text-gray-500">No grades found</div>
        ) : grades.map((grade) => (
          <Card key={grade._id} className="relative group">
            <CardContent className="pt-6">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleEdit(grade)}
              >
                <Edit2 className="w-4 h-4" />
              </Button>
              <div className="flex justify-between items-start mb-4 pr-10">
                <div>
                  <h3 className="text-lg font-bold">{grade.name}</h3>
                  <p className="text-sm text-gray-500">Level {grade.level}</p>
                </div>
                {/* Visualizing Range, could be refined */}
                <span className="text-xl font-bold text-blue-600">
                  {grade.defaultSalaryStructure ? `₹${(grade.defaultSalaryStructure.baseSalary / 1000).toFixed(0)}k Base` : 'Start Set'}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Range:</span>
                  <span>₹{grade.minSalary?.toLocaleString()} - ₹{grade.maxSalary?.toLocaleString()}</span>
                </div>
                {grade.defaultSalaryStructure && (
                  <div className="mt-4 pt-4 border-t space-y-1">
                    <p className="font-semibold text-xs text-gray-400 uppercase">Default Structure</p>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Basic:</span>
                      <span>₹{grade.defaultSalaryStructure.baseSalary.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Allowances (HRA+DA+Spl):</span>
                      <span>₹{(grade.defaultSalaryStructure.hra + grade.defaultSalaryStructure.da + grade.defaultSalaryStructure.specialAllowance).toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <GradeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        grade={selectedGrade}
        onSuccess={fetchGrades}
      />
    </div>
  );
}