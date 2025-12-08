import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, Mail, Phone, Calendar, Building2, Briefcase, DollarSign } from 'lucide-react';
import { employeeService } from '@/services/employee.service';
import { SalaryStructureModal } from '@/components/payroll/SalaryStructureModal';
import { payrollService } from '@/services/payroll.service';
import { SalaryStructure } from '@/types/payroll.types';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

export default function EmployeeDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [employee, setEmployee] = useState<any>(null);
  const [salaryStructure, setSalaryStructure] = useState<SalaryStructure | null>(null);
  const [loading, setLoading] = useState(true);
  const [showSalaryModal, setShowSalaryModal] = useState(false);

  const isAdminOrHR = ['admin', 'hr_admin'].includes(user?.role || '');

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        if (!id) return;
        const response = await employeeService.getEmployeeById(id);
        if (response.success) {
          setEmployee(response.data);
          // Only fetch salary if admin/hr
          if (isAdminOrHR) {
            fetchSalaryStructure(id);
          }
        }
      } catch (error) {
        console.error('Fetch employee error:', error);
        toast.error('Failed to fetch employee details');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id, isAdminOrHR]);

  const fetchSalaryStructure = async (employeeId: string) => {
    try {
      const res = await payrollService.getSalaryStructure(employeeId);
      if (res.data) setSalaryStructure(res.data);
    } catch (error) {
      console.error('Failed to fetch salary structure', error);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!employee) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Employee Not Found</h2>
        <Link to="/employees">
          <Button className="mt-4">Back to Employees</Button>
        </Link>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-yellow-100 text-yellow-800',
      suspended: 'bg-red-100 text-red-800',
      ceased: 'bg-gray-100 text-gray-800',
    };
    return colors[status?.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/employees">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{employee.firstName} {employee.lastName}</h1>
            <p className="text-gray-500 mt-1">{employee.employeeId}</p>
          </div>
        </div>
        <div className="space-x-2">
          {isAdminOrHR && (
            <Button variant="outline" onClick={() => setShowSalaryModal(true)}>
              <DollarSign className="w-4 h-4 mr-2" />
              Manage Salary
            </Button>
          )}
          <Link to={`/employees/${id}/edit`}>
            <Button>
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Information */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Full Name</p>
                <p className="font-medium">{employee.firstName} {employee.lastName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Date of Birth</p>
                <p className="font-medium">{new Date(employee.dateOfBirth).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Gender</p>
                <p className="font-medium capitalize">{employee.gender}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Marital Status</p>
                <p className="font-medium capitalize">{employee.maritalStatus || '-'}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-gray-500 mb-1">
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email
                </p>
                <p className="font-medium">{employee.email}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-gray-500 mb-1">
                  <Phone className="w-4 h-4 inline mr-1" />
                  Phone
                </p>
                <p className="font-medium">{employee.phone}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Employment Status */}
        <Card>
          <CardHeader>
            <CardTitle>Employment Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Badge className={getStatusColor(employee.status)}>
                {employee.status}
              </Badge>
            </div>
            <div>
              <p className="text-sm text-gray-500">Employment Type</p>
              <p className="font-medium capitalize">{employee.employmentType}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">
                <Calendar className="w-4 h-4 inline mr-1" />
                Date of Joining
              </p>
              <p className="font-medium">{new Date(employee.joiningDate || employee.createdAt).toLocaleDateString()}</p>
            </div>
            {employee.dateOfConfirmation && (
              <div>
                <p className="text-sm text-gray-500">Date of Confirmation</p>
                <p className="font-medium">{new Date(employee.dateOfConfirmation).toLocaleDateString()}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Department & Designation */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Department & Designation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">
                  <Building2 className="w-4 h-4 inline mr-1" />
                  Department
                </p>
                <p className="font-medium">{employee.department?.name || 'Unassigned'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">
                  <Briefcase className="w-4 h-4 inline mr-1" />
                  Designation
                </p>
                <p className="font-medium">{employee.designation?.title || 'Unassigned'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Grade</p>
                <p className="font-medium">{employee.grade?.name || 'Unassigned'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card>
          <CardHeader>
            <CardTitle>Address</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {employee.address ? (
              <div>
                <p className="text-sm text-gray-500">Address</p>
                <p className="font-medium text-sm">{employee.address.street}</p>
                <p className="text-sm text-gray-600">{employee.address.city}, {employee.address.state} - {employee.address.pincode}</p>
              </div>
            ) : (
              <p className="text-gray-500 italic">No address found</p>
            )}
          </CardContent>
        </Card>

        {/* Salary Information (Admin Only) */}
        {isAdminOrHR && salaryStructure && (
          <Card className="lg:col-span-3 border-blue-200 bg-blue-50/20">
            <CardHeader>
              <CardTitle className="flex items-center text-blue-800">
                <DollarSign className="w-5 h-5 mr-2" />
                Salary Structure
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Basic Pay</p>
                  <p className="font-bold">₹{salaryStructure.baseSalary.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">HRA</p>
                  <p className="font-medium">₹{salaryStructure.hra.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Special Allowance</p>
                  <p className="font-medium">₹{salaryStructure.specialAllowance.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Gross Deductions</p>
                  <p className="font-medium text-red-600">₹{(salaryStructure.providentFund + salaryStructure.professionalTax).toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {id && (
        <SalaryStructureModal
          isOpen={showSalaryModal}
          onClose={() => setShowSalaryModal(false)}
          employeeId={id}
          onSuccess={() => fetchSalaryStructure(id)}
        />
      )}
    </div>
  );
}