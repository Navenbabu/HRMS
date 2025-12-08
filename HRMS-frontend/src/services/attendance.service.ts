import api from '@/lib/api';

export interface AttendanceRecord {
    _id: string;
    employee: string;
    user: string;
    date: string;
    status: 'present' | 'absent' | 'late' | 'half-day' | 'on-leave';
    checkInTime?: string;
    checkOutTime?: string;
    workingHours?: number;
    location?: {
        latitude?: number;
        longitude?: number;
        address?: string;
    };
    remarks?: string;
}

export interface AttendanceSummary {
    totalDays: number;
    present: number;
    late: number;
    absent: number;
    percentage: number;
    totalWorkingHours: number;
    workingDays: number;
}

export interface TodayStatus {
    hasCheckedIn: boolean;
    hasCheckedOut: boolean;
    attendance: AttendanceRecord | null;
}

export interface TeamAttendanceRecord {
    employeeId: string;
    name: string;
    email?: string;
    department: string;
    checkInTime: string | null;
    checkOutTime: string | null;
    status: string;
    workingHours: number;
    totalHours?: number;
    breakDuration?: number;
    remarks?: string;
}

export interface TeamAttendanceData {
    summary: {
        total: number;
        present: number;
        late: number;
        absent: number;
        date: string;
    };
    attendance: TeamAttendanceRecord[];
}

class AttendanceService {
    async checkIn(location?: { latitude: number; longitude: number; address: string }) {
        const response = await api.post('/attendance/check-in', { location });
        return response.data;
    }

    async checkOut(location?: { latitude: number; longitude: number; address: string }) {
        const response = await api.post('/attendance/check-out', { location });
        return response.data;
    }

    async getTodayStatus(): Promise<TodayStatus> {
        const response = await api.get('/attendance/today');
        return response.data.data;
    }

    async getMyAttendance(month: number, year: number) {
        const response = await api.get('/attendance/me', {
            params: { month, year }
        });
        return response.data.data;
    }

    async getAttendanceSummary() {
        const response = await api.get('/attendance/summary');
        return response.data.data;
    }

    async getTeamAttendance(date?: string): Promise<TeamAttendanceData> {
        const response = await api.get('/attendance/team', {
            params: date ? { date } : {}
        });
        return response.data.data;
    }
}

export default new AttendanceService();
