import api from '@/lib/api';

export interface EmployeeData {
    firstName: string;
    middleName?: string;
    lastName: string;
    dateOfBirth: string;
    gender: 'Male' | 'Female' | 'Other';
    maritalStatus: 'Single' | 'Married' | 'Divorced' | 'Widowed';
    bloodGroup?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
    contactNumber: string;
    email: string;
    personalEmail?: string;
    permanentAddress: string;
    department: string;
    designation: string;
    grade: string;
    group: 'A' | 'B' | 'C';
    category: 'Technical' | 'Administrative' | 'Support';
    postingLocation: string;
    dateOfJoining: string;
    employmentType: 'Permanent' | 'Contract' | 'Temporary';
    panNumber?: string;
    aadhaarNumber?: string;
    pensionNumber?: string;
    gpfNumber?: string;
}

export const employeeService = {
    // Create new employee
    async createEmployee(data: EmployeeData) {
        // Transform data to match backend schema
        const payload = {
            ...data,
            phone: data.contactNumber,
            gender: data.gender.toLowerCase(),
            employmentType: data.employmentType.toLowerCase(),
            joiningDate: data.dateOfJoining,
            address: {
                street: data.permanentAddress,
                city: '', // Defaulting as form only has one address field
                state: '',
                pincode: ''
            }
        };
        const response = await api.post('/employees', payload);
        return response.data;
    },

    // Get all employees
    async getEmployees(params?: any) {
        const response = await api.get('/employees', { params });
        return response.data;
    },

    // Get employee by ID
    async getEmployeeById(id: string) {
        const response = await api.get(`/employees/${id}`);
        return response.data;
    },

    // Update employee
    async updateEmployee(id: string, data: Partial<EmployeeData>) {
        const response = await api.put(`/employees/${id}`, data);
        return response.data;
    },

    // Delete employee
    async deleteEmployee(id: string) {
        const response = await api.delete(`/employees/${id}`);
        return response.data;
    },

    // Get my profile
    async getMyProfile() {
        const response = await api.get('/employees/me');
        return response.data;
    },

    // Update my profile
    async updateMyProfile(data: Partial<EmployeeData>) {
        const response = await api.put('/employees/me', data);
        return response.data;
    },

    // Upload profile photo
    async uploadProfilePhoto(file: File) {
        const formData = new FormData();
        formData.append('photo', file);
        const response = await api.post('/employees/me/photo', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },
};
