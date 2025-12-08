export type PerformanceStatus = 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'COMPLETED';
export type PerformanceRating = 'OUTSTANDING' | 'VERY_GOOD' | 'GOOD' | 'SATISFACTORY' | 'NEEDS_IMPROVEMENT';

export interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  reviewPeriodStart: string;
  reviewPeriodEnd: string;
  reviewYear: number;
  
  // Self Assessment
  selfAssessment?: {
    achievements: string;
    challenges: string;
    training: string;
    goals: string;
    submittedAt?: string;
  };
  
  // Reporting Officer Assessment
  reportingOfficerId?: string;
  reportingOfficerName?: string;
  reportingOfficerReview?: {
    workQuality: number; // 1-10
    productivity: number;
    initiative: number;
    teamwork: number;
    communication: number;
    leadership: number;
    punctuality: number;
    overallRating: PerformanceRating;
    strengths: string;
    areasOfImprovement: string;
    recommendations: string;
    submittedAt?: string;
  };
  
  // Reviewing Officer Assessment
  reviewingOfficerId?: string;
  reviewingOfficerName?: string;
  reviewingOfficerReview?: {
    agreement: boolean;
    overallRating: PerformanceRating;
    comments: string;
    submittedAt?: string;
  };
  
  // Accepting Authority
  acceptingAuthorityId?: string;
  acceptingAuthorityName?: string;
  acceptingAuthorityReview?: {
    finalRating: PerformanceRating;
    remarks: string;
    promotionRecommended: boolean;
    trainingRecommended: boolean;
    submittedAt?: string;
  };
  
  status: PerformanceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PerformanceHistory {
  employeeId: string;
  reviews: {
    year: number;
    rating: PerformanceRating;
    reviewId: string;
  }[];
}

export interface TrainingRecommendation {
  id: string;
  employeeId: string;
  reviewId: string;
  trainingType: string;
  trainingName: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'RECOMMENDED' | 'APPROVED' | 'COMPLETED';
  recommendedBy: string;
  recommendedAt: string;
}