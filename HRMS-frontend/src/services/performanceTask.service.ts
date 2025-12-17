import api from '@/lib/api';
import { PerformanceTask, PerformanceGoal, CreateTaskData } from '@/types/performance.types';

export const performanceTaskService = {
    // Tasks
    createTask: async (data: CreateTaskData) => {
        const response = await api.post<{ success: boolean; data: PerformanceTask }>('/performance-tasks/tasks', data);
        return response.data;
    },

    getAssignees: async () => {
        const response = await api.get('/performance-tasks/assignees');
        return response.data;
    },

    getTasks: async () => {
        const response = await api.get<{ success: boolean; data: PerformanceTask[] }>('/performance-tasks/tasks');
        return response.data;
    },

    getTaskById: async (id: string) => {
        const response = await api.get<{ success: boolean; data: PerformanceTask }>(`/performance-tasks/tasks/${id}`);
        return response.data;
    },

    assignTask: async (id: string, userIds: string[]) => {
        const response = await api.post<{ success: boolean; data: PerformanceTask }>(`/performance-tasks/tasks/${id}/assign`, { userIds });
        return response.data;
    },

    deleteTask: async (id: string) => {
        const response = await api.delete<{ success: boolean; message: string }>(`/performance-tasks/tasks/${id}`);
        return response.data;
    },

    // Goals (Employee)
    getMyGoals: async () => {
        const response = await api.get<{ success: boolean; data: PerformanceGoal[] }>('/performance-tasks/goals');
        return response.data;
    },

    getGoalById: async (id: string) => {
        const response = await api.get<{ success: boolean; data: PerformanceGoal }>(`/performance-tasks/goals/${id}`);
        return response.data;
    },

    updateGoalProgress: async (id: string, progress: number, comment?: string) => {
        const response = await api.patch<{ success: boolean; data: PerformanceGoal }>(`/performance-tasks/goals/${id}/progress`, { progress, comment });
        return response.data;
    },

    submitGoal: async (id: string, selfRating: number, comment?: string) => {
        const response = await api.post<{ success: boolean; data: PerformanceGoal }>(`/performance-tasks/goals/${id}/submit`, { selfRating, comment });
        return response.data;
    },

    // Goals (Manager)
    getTeamGoals: async (taskId?: string) => {
        const url = taskId
            ? `/performance-tasks/goals/team?taskId=${taskId}`
            : '/performance-tasks/goals/team';
        const response = await api.get<{ success: boolean; data: PerformanceGoal[] }>(url);
        return response.data;
    },

    reviewGoal: async (id: string, data: { managerRating: number; finalRating: number; comment?: string }) => {
        const response = await api.post<{ success: boolean; data: PerformanceGoal }>(`/performance-tasks/goals/${id}/review`, data);
        return response.data;
    }
};
