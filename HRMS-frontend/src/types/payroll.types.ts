export interface SalaryStructure {
  _id: string;
  employee: string;
  baseSalary: number;
  hra: number;
  da: number;
  specialAllowance: number;
  travelAllowance: number;
  medicalAllowance: number;
  providentFund: number;
  professionalTax: number;
}

export interface PayrollRecord {
  _id: string;
  employee: {
    _id: string;
    firstName: string;
    lastName: string;
    employeeId: string;
    department: string;
    designation: string;
  };
  month: string;
  year: number;
  salaryStructure: {
    baseSalary: number;
    hra: number;
    da: number;
    specialAllowance: number;
    grossSalary: number;
  };
  attendance: {
    totalDays: number;
    presentDays: number;
    paidLeaveDays: number;
    unpaidLeaveDays: number;
    payableDays: number;
  };
  earnings: {
    basic: number;
    hra: number;
    da: number;
    special: number;
    bonus: number;
    totalEarnings: number;
  };
  deductions: {
    pf: number;
    professionalTax: number;
    tax: number;
    unpaidLeaveDeduction: number;
    other: number;
    totalDeductions: number;
  };
  netSalary: number;
  status: 'draft' | 'processed' | 'paid';
  paymentDate?: string;
  remarks?: string;
}

export interface ProcessPayrollPayload {
  month: string;
  year: number;
  employees?: string[]; // Optional: List of IDs to process
}