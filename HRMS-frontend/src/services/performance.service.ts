import api from '@/lib/api';
import { PerformanceCycle, Goal, PerformanceReview, CreateCycleData, CreateGoalData, UpdateGoalData } from '@/types/performance.types';

export const performanceService = {
    // Cycles
    createCycle: async (data: CreateCycleData) => {
        const response = await api.post<{ success: boolean; data: PerformanceCycle }>('/performance/cycles', data);
        return response.data;
    },

    getCycles: async () => {
        const response = await api.get<{ success: boolean; data: PerformanceCycle[] }>('/performance/cycles');
        return response.data;
    },

    getActiveCycle: async () => {
        const response = await api.get<{ success: boolean; data: PerformanceCycle }>('/performance/cycles/active');
        return response.data;
    },

    updateCycleStatus: async (id: string, status: string) => {
        const response = await api.put<{ success: boolean; data: PerformanceCycle }>(`/performance/cycles/${id}/status`, { status });
        return response.data;
    },

    // Goals
    addGoal: async (data: CreateGoalData) => {
        const response = await api.post<{ success: boolean; data: Goal }>('/performance/goals', data);
        return response.data;
    },

    getMyGoals: async (cycleId?: string) => {
        const params = cycleId ? { cycleId } : {};
        const response = await api.get<{ success: boolean; data: Goal[] }>('/performance/goals', { params });
        return response.data;
    },

    updateGoal: async (id: string, data: UpdateGoalData) => {
        const response = await api.put<{ success: boolean; data: Goal }>(`/performance/goals/${id}`, data);
        return response.data;
    },

    deleteGoal: async (id: string) => {
        const response = await api.delete<{ success: boolean; message: string }>(`/performance/goals/${id}`);
        return response.data;
    },

    // Reviews
    createReview: async (employeeId: string, cycleId: string) => {
        const response = await api.post<{ success: boolean; data: PerformanceReview }>('/performance/reviews', { employeeId, cycleId });
        return response.data;
    },

    getMyReview: async (cycleId: string) => {
        const response = await api.get<{ success: boolean; data: PerformanceReview }>('/performance/reviews/me', { params: { cycleId } });
        return response.data;
    },

    updateSelfAssessment: async (id: string, data: { selfRating: number; selfComment: string }) => {
        const response = await api.put<{ success: boolean; data: PerformanceReview }>(`/performance/reviews/${id}/self-assessment`, data);
        return response.data;
    },

    getTeamReviews: async (cycleId?: string) => {
        const params = cycleId ? { cycleId } : {};
        const response = await api.get<{ success: boolean; data: PerformanceReview[] }>('/performance/reviews/team', { params });
        return response.data;
    },

    submitManagerReview: async (id: string, data: { managerRating: number; managerComment: string; finalRating: number; feedback: string }) => {
        const response = await api.put<{ success: boolean; data: PerformanceReview }>(`/performance/reviews/${id}/manager-review`, data);
        return response.data;
    },

    getAllCycleReviews: async (cycleId: string) => {
        const response = await api.get<{ success: boolean; data: PerformanceReview[] }>(`/performance/cycles/${cycleId}/reviews`);
        return response.data;
    },

    getReviewById: async (reviewId: string) => {
        const response = await api.get<{ success: boolean; data: PerformanceReview }>(`/performance/reviews/${reviewId}`);
        return response.data;
    }
};
