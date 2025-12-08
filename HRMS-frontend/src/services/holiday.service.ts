import api from '@/lib/api';

export interface Holiday {
    _id: string;
    name: string;
    date: string;
    year: number;
    type: 'national' | 'festival' | 'other';
    description?: string;
}

export const holidayService = {
    async getHolidays(year?: number) {
        const response = await api.get('/holidays', { params: { year } });
        return response.data;
    },

    async addHoliday(data: Omit<Holiday, '_id' | 'year'>) {
        const response = await api.post('/holidays', data);
        return response.data;
    },

    async deleteHoliday(id: string) {
        const response = await api.delete(`/holidays/${id}`);
        return response.data;
    }
};
