export interface Department {
  id: string;
  code: string;
  name: string;
  parentDepartmentId?: string;
  headOfDepartment?: string;
  location: string;
  sanctionedStrength: number;
  workingStrength: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Designation {
  id: string;
  code: string;
  title: string;
  level: number;
  gradeId: string;
  department?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Grade {
  id: string;
  code: string;
  name: string;
  level: number;
  basicPay: number;
  minPay: number;
  maxPay: number;
  incrementAmount: number;
  allowances: {
    da: number; // Dearness Allowance %
    hra: number; // House Rent Allowance %
    ta: number; // Transport Allowance
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrgUnit {
  id: string;
  name: string;
  type: 'DEPARTMENT' | 'DIVISION' | 'SECTION' | 'UNIT';
  parentId?: string;
  headId?: string;
  children?: OrgUnit[];
}