import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar } from 'lucide-react';
import { holidayService, Holiday } from '@/services/holiday.service';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function HolidayPage() {
    const [holidays, setHolidays] = useState<Holiday[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHolidays = async () => {
            try {
                const response = await holidayService.getHolidays();
                if (response.success) {
                    setHolidays(response.data);
                }
            } catch (error) {
                console.error('Fetch holidays error:', error);
                toast.error('Failed to load holidays');
            } finally {
                setLoading(false);
            }
        };

        fetchHolidays();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Holiday Calendar</h1>
                    <p className="text-gray-500 mt-1">Upcoming public holidays and events</p>
                </div>
                {/* Admin input can go here later */}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        {(new Date()).getFullYear()} Holidays
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-4">Loading...</div>
                    ) : holidays.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <p>No holidays found for this year</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {holidays.map((holiday) => (
                                <div key={holiday._id} className="border rounded-lg p-4 hover:shadow-sm transition-shadow bg-white flex flex-col justify-between h-32 relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                                    <div>
                                        <div className="font-semibold text-lg">{holiday.name}</div>
                                        <div className="text-gray-500 text-sm mt-1">{format(new Date(holiday.date), 'EEEE, MMM dd, yyyy')}</div>
                                    </div>
                                    <div className="flex justify-end mt-2">
                                        <Badge variant={holiday.type === 'national' ? 'default' : 'secondary'} className="capitalize">
                                            {holiday.type}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
