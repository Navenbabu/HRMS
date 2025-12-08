import api from '@/lib/api';
import { PayrollRecord, ProcessPayrollPayload, SalaryStructure } from '@/types/payroll.types';

export const payrollService = {
    // Get Salary Structure for an employee
    async getSalaryStructure(employeeId: string) {
        const response = await api.get<{ success: boolean; data: SalaryStructure }>(`/payroll/structure/${employeeId}`);
        return response.data;
    },

    // Upsert Salary Structure
    async updateSalaryStructure(data: Partial<SalaryStructure> & { employeeId: string }) {
        const response = await api.post<{ success: boolean; data: SalaryStructure }>('/payroll/structure', data);
        return response.data;
    },

    // Process Payroll (Run Calculation)
    async processPayroll(data: ProcessPayrollPayload) {
        const response = await api.post<{ success: boolean; data: PayrollRecord[]; message: string }>('/payroll/process', data);
        return response.data;
    },

    // Get Payslips / History
    async getPayslips(filters?: { employeeId?: string; month?: string; year?: number }) {
        const response = await api.get<{ success: boolean; data: PayrollRecord[] }>('/payroll', { params: filters });
        return response.data;
    }
};
