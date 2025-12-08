import { useState, useEffect } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { employeeService, type EmployeeData } from '@/services/employee.service';
import { organizationService, type Department, type Designation, type Grade } from '@/services/organization.service';
import { ROUTES } from '@/constants/routes';

export default function EmployeeCreatePage() {
    const navigate = useNavigate();
    const { id: employeeId } = useParams();
    const isEdit = Boolean(employeeId);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    // Dropdown data
    const [departments, setDepartments] = useState<Department[]>([]);
    const [designations, setDesignations] = useState<Designation[]>([]);
    const [grades, setGrades] = useState<Grade[]>([]);
    const [loadingData, setLoadingData] = useState(true);

    // Form data
    const [formData, setFormData] = useState<EmployeeData>({
        firstName: '',
        middleName: '',
        lastName: '',
        dateOfBirth: '',
        gender: 'Male',
        maritalStatus: 'Single',
        bloodGroup: undefined,
        contactNumber: '',
        email: '',
        personalEmail: '',
        permanentAddress: '',
        department: '',
        designation: '',
        grade: '',
        group: 'A',
        category: 'Administrative',
        postingLocation: '',
        dateOfJoining: '',
        employmentType: 'Permanent',
        panNumber: '',
        aadhaarNumber: '',
        pensionNumber: '',
        gpfNumber: '',
    });

    // Derived state for filtered designations
    const [filteredDesignations, setFilteredDesignations] = useState<Designation[]>([]);
    // Display string for the auto-selected Pay Scale
    const [payScaleDisplay, setPayScaleDisplay] = useState('');

    // Fetch departments and designations (grades are now part of designation)
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoadingData(true);
                setError('');

                const [deptResponse, desigResponse] = await Promise.all([
                    organizationService.getDepartments().catch(err => {
                        console.error('Error fetching departments:', err);
                        return { data: [] };
                    }),
                    organizationService.getDesignations().catch(err => {
                        console.error('Error fetching designations:', err);
                        return { data: [] };
                    })
                ]);

                setDepartments(deptResponse.data || []);
                setDesignations(desigResponse.data || []);

                if (!deptResponse.data?.length || !desigResponse.data?.length) {
                    setError('Warning: Master data missing. Please contact admin to seed Departments and Designations.');
                }
                // If editing, fetch employee data
                if (isEdit) {
                    const empRes = await employeeService.getEmployeeById(employeeId!);
                    const emp = empRes.data;
                    setFormData(prev => ({
                        ...prev,
                        firstName: emp.firstName || '',
                        middleName: emp.middleName || '',
                        lastName: emp.lastName || '',
                        dateOfBirth: emp.dateOfBirth ? emp.dateOfBirth.split('T')[0] : '',
                        gender: (emp.gender === 'male' || emp.gender === 'female' || emp.gender === 'other') ? emp.gender[0].toUpperCase() + emp.gender.slice(1) : (emp.gender || 'Male'),
                        maritalStatus: emp.maritalStatus || 'Single',
                        bloodGroup: emp.bloodGroup,
                        contactNumber: emp.phone || emp.contactNumber || '',
                        email: emp.email || '',
                        personalEmail: emp.personalEmail || '',
                        permanentAddress: emp.address?.street || emp.permanentAddress || '',
                        department: emp.department?._id || emp.department || '',
                        designation: emp.designation?._id || emp.designation || '',
                        grade: emp.grade?._id || emp.grade || '',
                        group: emp.group || 'A',
                        category: emp.category || 'Administrative',
                        postingLocation: emp.postingLocation || '',
                        dateOfJoining: emp.joiningDate ? emp.joiningDate.split('T')[0] : '',
                        employmentType: emp.employmentType ? emp.employmentType.charAt(0).toUpperCase() + emp.employmentType.slice(1) : 'Permanent',
                        panNumber: emp.panNumber || '',
                        aadhaarNumber: emp.aadhaarNumber || '',
                        pensionNumber: emp.pensionNumber || '',
                        gpfNumber: emp.gpfNumber || '',
                    }));
                }
            } catch (err: any) {
                console.error('Error fetching data:', err);
                setError('Failed to load form data.');
            } finally {
                setLoadingData(false);
            }
        };

        fetchData();
    }, []);

    // Filter Designations when Department changes
    useEffect(() => {
        if (formData.department) {
            const filtered = designations.filter(d => d.department === formData.department || (d.department as any)?._id === formData.department);
            setFilteredDesignations(filtered);
            // Reset dependent fields if designation is no longer valid or just to be safe
            if (!filtered.find(d => d._id === formData.designation)) {
                setFormData(prev => ({ ...prev, designation: '', grade: '', group: 'A', category: 'Administrative' }));
                setPayScaleDisplay('');
            }
        } else {
            setFilteredDesignations([]);
        }
    }, [formData.department, designations]);

    const handleChange = (field: keyof EmployeeData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Special handler for Designation selection
    const handleDesignationChange = (designationId: string) => {
        const selectedDesig = designations.find(d => d._id === designationId);
        if (selectedDesig && selectedDesig.grade) {
            setFormData(prev => ({
                ...prev,
                designation: designationId,
                grade: selectedDesig.grade._id,
                group: selectedDesig.group || selectedDesig.grade.name.includes('A') ? 'A' : 'C', // Fallback or strict
                category: selectedDesig.category as any
            }));

            // Set display text
            const g = selectedDesig.grade;
            setPayScaleDisplay(`${g.name}: ₹${g.minSalary.toLocaleString()} - ₹${g.maxSalary.toLocaleString()}`);
        } else {
            // Should not happen if data is seeded correctly
            handleChange('designation', designationId);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess(false);
        setLoading(true);

        try {
            if (isEdit) {
                await employeeService.updateEmployee(employeeId!, formData);
                setSuccess(true);
                navigate(ROUTES.EMPLOYEES);
            } else {
                await employeeService.createEmployee(formData);
                setSuccess(true);
                setTimeout(() => {
                    navigate(ROUTES.EMPLOYEES);
                }, 1500);
            }
        } catch (err: any) {
            console.error('Error saving employee:', err);
            setError(err.response?.data?.error || 'Failed to save employee. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (loadingData) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link to={ROUTES.EMPLOYEES}>
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">{isEdit ? 'Edit Employee' : 'Add New Employee'}</h1>
                    <p className="text-gray-500 mt-1">{isEdit ? 'Update employee details' : 'Fill in the employee details'}</p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                {error && (
                    <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                )}

                {success && (
                    <Alert className="bg-green-50 text-green-900 border-green-200">
                        <AlertDescription>Employee created successfully! Redirecting...</AlertDescription>
                    </Alert>
                )}

                {/* Personal Details */}
                <Card>
                    <CardHeader>
                        <CardTitle>Personal Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="firstName">First Name *</Label>
                                <Input
                                    id="firstName"
                                    value={formData.firstName}
                                    onChange={(e) => handleChange('firstName', e.target.value)}
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="middleName">Middle Name</Label>
                                <Input
                                    id="middleName"
                                    value={formData.middleName}
                                    onChange={(e) => handleChange('middleName', e.target.value)}
                                    disabled={loading}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="lastName">Last Name *</Label>
                                <Input
                                    id="lastName"
                                    value={formData.lastName}
                                    onChange={(e) => handleChange('lastName', e.target.value)}
                                    required
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                                <Input
                                    id="dateOfBirth"
                                    type="date"
                                    value={formData.dateOfBirth}
                                    onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                                    required
                                    disabled={loading}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="gender">Gender *</Label>
                                <Select
                                    value={formData.gender}
                                    onValueChange={(value) => handleChange('gender', value as any)}
                                    disabled={loading}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Male">Male</SelectItem>
                                        <SelectItem value="Female">Female</SelectItem>
                                        <SelectItem value="Other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="maritalStatus">Marital Status *</Label>
                                <Select
                                    value={formData.maritalStatus}
                                    onValueChange={(value) => handleChange('maritalStatus', value as any)}
                                    disabled={loading}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Single">Single</SelectItem>
                                        <SelectItem value="Married">Married</SelectItem>
                                        <SelectItem value="Divorced">Divorced</SelectItem>
                                        <SelectItem value="Widowed">Widowed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="contactNumber">Contact Number *</Label>
                                <Input
                                    id="contactNumber"
                                    type="tel"
                                    value={formData.contactNumber}
                                    onChange={(e) => handleChange('contactNumber', e.target.value)}
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Official Email *</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => handleChange('email', e.target.value)}
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="personalEmail">Personal Email</Label>
                                <Input
                                    id="personalEmail"
                                    type="email"
                                    value={formData.personalEmail}
                                    onChange={(e) => handleChange('personalEmail', e.target.value)}
                                    disabled={loading}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="bloodGroup">Blood Group</Label>
                                <Select
                                    value={formData.bloodGroup}
                                    onValueChange={(value) => handleChange('bloodGroup', value as any)}
                                    disabled={loading}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Blood Group" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                                            <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="permanentAddress">Permanent Address *</Label>
                            <Textarea
                                id="permanentAddress"
                                value={formData.permanentAddress}
                                onChange={(e) => handleChange('permanentAddress', e.target.value)}
                                required
                                disabled={loading}
                                rows={3}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Employment Details */}
                <Card>
                    <CardHeader>
                        <CardTitle>Employment Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="department">Department *</Label>
                                <Select
                                    value={formData.department}
                                    onValueChange={(value) => handleChange('department', value)}
                                    disabled={loading}
                                    required
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select department" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {departments.map((dept) => (
                                            <SelectItem key={dept._id} value={dept._id}>
                                                {dept.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="designation">Designation *</Label>
                                <Select
                                    value={formData.designation}
                                    onValueChange={handleDesignationChange}
                                    disabled={loading || !formData.department}
                                    required
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder={formData.department ? "Select designation" : "Select Department first"} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {filteredDesignations.length > 0 ? (
                                            filteredDesignations.map((desig) => (
                                                <SelectItem key={desig._id} value={desig._id}>
                                                    {desig.title}
                                                </SelectItem>
                                            ))
                                        ) : (
                                            <div className="px-2 py-6 text-center text-sm text-gray-500">
                                                No designations found
                                            </div>
                                        )}
                                    </SelectContent>
                                </Select>
                                {formData.department && filteredDesignations.length === 0 && (
                                    <Alert className="mt-2">
                                        <AlertDescription className="text-sm">
                                            <strong>No designations available for this department.</strong>
                                            <br />
                                            Please run the seed script to populate designations:
                                            <code className="block mt-2 p-2 bg-gray-100 rounded text-xs">
                                                cd HRMS-backend && node src/utils/seed_govt_masters.js
                                            </code>
                                        </AlertDescription>
                                    </Alert>
                                )}
                            </div>

                            {/* Auto-populated Read Only Fields */}
                            <div className="space-y-2">
                                <Label htmlFor="gradeDisplay">Pay Level (Auto-Filled)</Label>
                                <Input
                                    value={payScaleDisplay || 'Select Designation to view Pay Scale'}
                                    disabled
                                    className="bg-gray-50 font-medium text-blue-700"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="group">Group (Auto-Filled)</Label>
                                <Select
                                    value={formData.group}
                                    disabled
                                >
                                    <SelectTrigger className="bg-gray-50">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="A">Group A</SelectItem>
                                        <SelectItem value="B">Group B</SelectItem>
                                        <SelectItem value="C">Group C</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="category">Category (Auto-Filled)</Label>
                                <Select
                                    value={formData.category}
                                    disabled
                                >
                                    <SelectTrigger className="bg-gray-50">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Administrative">Administrative</SelectItem>
                                        <SelectItem value="Technical">Technical</SelectItem>
                                        <SelectItem value="Support">Support</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="dateOfJoining">Date of Joining *</Label>
                                <Input
                                    id="dateOfJoining"
                                    type="date"
                                    value={formData.dateOfJoining}
                                    onChange={(e) => handleChange('dateOfJoining', e.target.value)}
                                    required
                                    disabled={loading}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="employmentType">Employment Type *</Label>
                                <Select
                                    value={formData.employmentType}
                                    onValueChange={(value: any) => handleChange('employmentType', value)}
                                    disabled={loading}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Permanent">Permanent</SelectItem>
                                        <SelectItem value="Contract">Contract</SelectItem>
                                        <SelectItem value="Temporary">Temporary</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="postingLocation">Posting Location *</Label>
                                <Input
                                    id="postingLocation"
                                    value={formData.postingLocation}
                                    onChange={(e) => handleChange('postingLocation', e.target.value)}
                                    required
                                    disabled={loading}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Government-Specific Fields */}
                <Card>
                    <CardHeader>
                        <CardTitle>Government-Specific Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="panNumber">PAN Number</Label>
                                <Input
                                    id="panNumber"
                                    value={formData.panNumber}
                                    onChange={(e) => handleChange('panNumber', e.target.value)}
                                    placeholder="ABCDE1234F"
                                    disabled={loading}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="aadhaarNumber">Aadhaar Number</Label>
                                <Input
                                    id="aadhaarNumber"
                                    value={formData.aadhaarNumber}
                                    onChange={(e) => handleChange('aadhaarNumber', e.target.value)}
                                    placeholder="1234 5678 9012"
                                    disabled={loading}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="pensionNumber">Pension Number</Label>
                                <Input
                                    id="pensionNumber"
                                    value={formData.pensionNumber}
                                    onChange={(e) => handleChange('pensionNumber', e.target.value)}
                                    disabled={loading}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="gpfNumber">GPF/NPS Account Number</Label>
                                <Input
                                    id="gpfNumber"
                                    value={formData.gpfNumber}
                                    onChange={(e) => handleChange('gpfNumber', e.target.value)}
                                    disabled={loading}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Submit Buttons */}
                <div className="flex justify-end gap-4">
                    <Link to={ROUTES.EMPLOYEES}>
                        <Button type="button" variant="outline" disabled={loading}>
                            Cancel
                        </Button>
                    </Link>
                    <Button type="submit" disabled={loading}>
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Creating...
                            </>
                        ) : (
                            'Create Employee'
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}
