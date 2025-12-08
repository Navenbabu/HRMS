import api from '@/lib/api';

export interface Department {
    _id: string;
    name: string;
    code: string;
    description?: string;
}

export interface Designation {
    _id: string;
    title: string;
    department: string;
    grade: Grade; // Populated Object
    group: 'A' | 'B' | 'C';
    category: 'Technical' | 'Administrative' | 'Support';
}

export interface Grade {
    _id: string;
    name: string;
    level: number;
    minSalary: number;
    maxSalary: number;
    defaultSalaryStructure?: {
        baseSalary: number;
        hra: number;
        da: number;
        specialAllowance: number;
        providentFund: number;
        professionalTax: number;
    };
}

export const organizationService = {
    // Get all departments
    async getDepartments() {
        const response = await api.get('/organization/departments');
        // Backend returns { success: true, data: [...] }
        return { data: response.data.data || [] };
    },

    // Get all designations
    async getDesignations(departmentId?: string) {
        const params = departmentId ? { department: departmentId } : {};
        const response = await api.get('/organization/designations', { params });
        // Backend returns { success: true, data: [...] }
        return { data: response.data.data || [] };
    },

    // Get all grades
    async getGrades() {
        const response = await api.get('/organization/grades');
        // Backend returns { success: true, data: Grade[] }
        return { data: response.data.data || [] };
    },

    async createGrade(data: Partial<Grade>) {
        const response = await api.post('/organization/grades', data);
        return response.data;
    },

    async updateGrade(id: string, data: Partial<Grade>) {
        const response = await api.put(`/organization/grades/${id}`, data);
        return response.data;
    },

    async createDesignation(data: Partial<Designation>) {
        const response = await api.post('/organization/designations', data);
        return response.data;
    },

    async createDepartment(data: Partial<Department>) {
        const response = await api.post('/organization/departments', data);
        return response.data;
    }
};
