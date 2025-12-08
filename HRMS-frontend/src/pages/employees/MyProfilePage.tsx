import { useEffect, useId, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Camera, Save, User } from 'lucide-react';
import { employeeService, type EmployeeData } from '@/services/employee.service';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

export default function MyProfilePage() {
  const { user } = useAuth();
  const photoInputId = useId();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [formData, setFormData] = useState<{
    phone: string;
    personalEmail: string;
    address: {
      street: string;
      city: string;
      state: string;
      pincode: string;
    };
    emergencyContact: {
      name: string;
      relationship: string;
      phone: string;
    };
    bankDetails: {
      accountNumber: string;
      ifscCode: string;
      bankName: string;
      branchName: string;
    };
    maritalStatus: EmployeeData['maritalStatus'];
    bloodGroup?: EmployeeData['bloodGroup'];
  }>({
    phone: '',
    personalEmail: '',
    address: {
      street: '',
      city: '',
      state: '',
      pincode: ''
    },
    emergencyContact: {
      name: '',
      relationship: '',
      phone: ''
    },
    bankDetails: {
      accountNumber: '',
      ifscCode: '',
      bankName: '',
      branchName: ''
    },
    maritalStatus: 'Single',
    bloodGroup: undefined
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await employeeService.getMyProfile();
      if (response.success) {
        const emp = response.data;
        setProfile(emp);
        setFormData({
          phone: emp.phone || '',
          personalEmail: emp.personalEmail || '',
          address: emp.address || { street: '', city: '', state: '', pincode: '' },
          emergencyContact: emp.emergencyContact || { name: '', relationship: '', phone: '' },
          bankDetails: emp.bankDetails || { accountNumber: '', ifscCode: '', bankName: '', branchName: '' },
          maritalStatus: emp.maritalStatus || 'Single',
          bloodGroup: (emp.bloodGroup as EmployeeData['bloodGroup'] | undefined) ?? undefined
        });
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await employeeService.updateMyProfile(formData);
      if (response.success) {
        toast.success('Profile updated successfully');
        loadProfile();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    try {
      setUploadingPhoto(true);
      const response = await employeeService.uploadProfilePhoto(file);
      if (response.success) {
        toast.success('Profile photo uploaded successfully');
        loadProfile();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Profile not found</p>
      </div>
    );
  }

  const initials = `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase();

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-6">
            <div className="relative">
              <Avatar className="w-24 h-24">
                <AvatarImage src={profile.profileImage} alt={profile.firstName} />
                <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
              </Avatar>
              <input
                id={photoInputId}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                aria-label="Upload profile photo"
              />
              <label
                htmlFor={photoInputId}
                className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700"
              >
                <Camera className="w-4 h-4" />
                <span className="sr-only">Upload profile photo</span>
              </label>
            </div>
            <div className="flex-1">
              <CardTitle className="text-2xl">
                {profile.firstName} {profile.middleName} {profile.lastName}
              </CardTitle>
              <CardDescription className="text-base mt-1">
                {profile.employeeId} • {profile.designation?.title || 'N/A'}
              </CardDescription>
              <div className="mt-2 text-sm text-gray-600">
                <p>{profile.department?.name || 'N/A'}</p>
                <p>{profile.email}</p>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Update your personal details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Email (Official)</Label>
              <Input value={profile.email} disabled className="bg-gray-50" />
            </div>
            <div className="space-y-2">
              <Label>Personal Email</Label>
              <Input
                value={formData.personalEmail}
                onChange={(e) => setFormData({ ...formData, personalEmail: e.target.value })}
                type="email"
                placeholder="your.email@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 1234567890"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Marital Status</Label>
                <Select
                  value={formData.maritalStatus}
                  onValueChange={(value: any) => setFormData({ ...formData, maritalStatus: value })}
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
              <div className="space-y-2">
                <Label>Blood Group</Label>
                <Select
                  value={formData.bloodGroup ?? ''}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      bloodGroup: value ? (value as EmployeeData['bloodGroup']) : undefined
                    })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Not Specified</SelectItem>
                    <SelectItem value="A+">A+</SelectItem>
                    <SelectItem value="A-">A-</SelectItem>
                    <SelectItem value="B+">B+</SelectItem>
                    <SelectItem value="B-">B-</SelectItem>
                    <SelectItem value="AB+">AB+</SelectItem>
                    <SelectItem value="AB-">AB-</SelectItem>
                    <SelectItem value="O+">O+</SelectItem>
                    <SelectItem value="O-">O-</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Textarea
                value={formData.address.street}
                onChange={(e) => setFormData({
                  ...formData,
                  address: { ...formData.address, street: e.target.value }
                })}
                placeholder="Street address"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>City</Label>
                <Input
                  value={formData.address.city}
                  onChange={(e) => setFormData({
                    ...formData,
                    address: { ...formData.address, city: e.target.value }
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input
                  value={formData.address.state}
                  onChange={(e) => setFormData({
                    ...formData,
                    address: { ...formData.address, state: e.target.value }
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label>Pincode</Label>
                <Input
                  value={formData.address.pincode}
                  onChange={(e) => setFormData({
                    ...formData,
                    address: { ...formData.address, pincode: e.target.value }
                  })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Employment Information (Read-only) */}
        <Card>
          <CardHeader>
            <CardTitle>Employment Information</CardTitle>
            <CardDescription>This information is managed by HR</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Department</Label>
              <Input value={profile.department?.name || 'N/A'} disabled className="bg-gray-50" />
            </div>
            <div className="space-y-2">
              <Label>Designation</Label>
              <Input value={profile.designation?.title || 'N/A'} disabled className="bg-gray-50" />
            </div>
            <div className="space-y-2">
              <Label>Grade / Pay Level</Label>
              <Input value={profile.grade?.name || 'N/A'} disabled className="bg-gray-50" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Group</Label>
                <Input value={profile.group || 'N/A'} disabled className="bg-gray-50" />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Input value={profile.category || 'N/A'} disabled className="bg-gray-50" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Joining Date</Label>
              <Input
                value={profile.joiningDate ? new Date(profile.joiningDate).toLocaleDateString() : 'N/A'}
                disabled
                className="bg-gray-50"
              />
            </div>
            {profile.reportingTo && (
              <div className="space-y-2">
                <Label>Reporting Manager</Label>
                <Input
                  value={`${profile.reportingTo.firstName} ${profile.reportingTo.lastName} (${profile.reportingTo.employeeId})`}
                  disabled
                  className="bg-gray-50"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Emergency Contact */}
        <Card>
          <CardHeader>
            <CardTitle>Emergency Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                value={formData.emergencyContact.name}
                onChange={(e) => setFormData({
                  ...formData,
                  emergencyContact: { ...formData.emergencyContact, name: e.target.value }
                })}
              />
            </div>
            <div className="space-y-2">
              <Label>Relationship</Label>
              <Input
                value={formData.emergencyContact.relationship}
                onChange={(e) => setFormData({
                  ...formData,
                  emergencyContact: { ...formData.emergencyContact, relationship: e.target.value }
                })}
                placeholder="e.g., Spouse, Parent, Sibling"
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                value={formData.emergencyContact.phone}
                onChange={(e) => setFormData({
                  ...formData,
                  emergencyContact: { ...formData.emergencyContact, phone: e.target.value }
                })}
                placeholder="+91 1234567890"
              />
            </div>
          </CardContent>
        </Card>

        {/* Bank Details */}
        <Card>
          <CardHeader>
            <CardTitle>Bank Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Bank Name</Label>
              <Input
                value={formData.bankDetails.bankName}
                onChange={(e) => setFormData({
                  ...formData,
                  bankDetails: { ...formData.bankDetails, bankName: e.target.value }
                })}
              />
            </div>
            <div className="space-y-2">
              <Label>Branch Name</Label>
              <Input
                value={formData.bankDetails.branchName}
                onChange={(e) => setFormData({
                  ...formData,
                  bankDetails: { ...formData.bankDetails, branchName: e.target.value }
                })}
              />
            </div>
            <div className="space-y-2">
              <Label>Account Number</Label>
              <Input
                value={formData.bankDetails.accountNumber}
                onChange={(e) => setFormData({
                  ...formData,
                  bankDetails: { ...formData.bankDetails, accountNumber: e.target.value }
                })}
              />
            </div>
            <div className="space-y-2">
              <Label>IFSC Code</Label>
              <Input
                value={formData.bankDetails.ifscCode}
                onChange={(e) => setFormData({
                  ...formData,
                  bankDetails: { ...formData.bankDetails, ifscCode: e.target.value.toUpperCase() }
                })}
                placeholder="ABCD0123456"
                maxLength={11}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} size="lg">
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </div>
  );
}




