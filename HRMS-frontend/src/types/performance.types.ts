export interface PerformanceCycle {
  _id: string;
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export interface Goal {
  _id: string;
  user: string; // User ID
  cycle: string | PerformanceCycle;
  title: string;
  description?: string;
  category: 'PROFESSIONAL' | 'PERSONAL' | 'PROJECT' | 'LEARNING';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  progress: number;
  weightage: number;
  managerComment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PerformanceReview {
  _id: string;
  employee: any; // Populated User
  reviewer: any; // Populated User
  cycle: string | PerformanceCycle;
  status: 'DRAFT' | 'SUBMITTED_BY_EMPLOYEE' | 'REVIEWED_BY_MANAGER' | 'FINALIZED';

  selfRating?: number;
  selfComment?: string;

  managerRating?: number;
  managerComment?: string;

  finalRating?: number;
  feedback?: string;

  submittedAt?: string;
  reviewedAt?: string;
  finalizedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCycleData {
  title: string;
  startDate: string;
  endDate: string;
  description?: string;
}

export interface CreateGoalData {
  cycleId: string;
  title: string;
  description?: string;
  category: string;
  weightage?: number;
}

export interface UpdateGoalData {
  title?: string;
  description?: string;
  category?: string;
  status?: string;
  progress?: number;
}