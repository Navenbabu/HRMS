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

// --- Performance Tasks (Sprint 9 Enhancement) ---

export interface PerformanceTask {
  _id: string;
  title: string;
  description?: string;
  owner: string | any; // User ID or populated User
  assignees: string[] | any[];
  startDate: string;
  dueDate: string;
  weight: number;
  visibility: 'PUBLIC' | 'PRIVATE';
  scoringMode: 'MANUAL' | 'AUTO' | 'HYBRID';
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export interface GoalHistory {
  action: string;
  changedBy: string;
  details: string;
  timestamp: string;
}

export interface GoalComment {
  user: string | any;
  text: string;
  createdAt: string;
}

export interface PerformanceGoal {
  _id: string;
  taskId: string | PerformanceTask;
  employee: string | any;
  progress: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'SUBMITTED' | 'REVIEWED';
  selfRating?: number;
  managerRating?: number;
  finalRating?: number;
  comments: GoalComment[];
  history: GoalHistory[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  startDate: string;
  dueDate: string;
  weight?: number;
  visibility: 'PUBLIC' | 'PRIVATE';
  scoringMode: 'MANUAL' | 'AUTO' | 'HYBRID';
  assignees?: string[];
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