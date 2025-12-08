import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import attendanceService, { TeamAttendanceRecord } from '@/services/attendance.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Users, Clock, Filter } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function TeamAttendancePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [teamData, setTeamData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    fetchTeamAttendance();
  }, [selectedDate]);

  const fetchTeamAttendance = async () => {
    try {
      setLoading(true);
      const data = await attendanceService.getTeamAttendance(selectedDate);
      setTeamData(data);
    } catch (error) {
      console.error('Failed to fetch team attendance:', error);
      toast({
        title: 'Error',
        description: 'Failed to load team attendance',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800';
      case 'late':
        return 'bg-yellow-100 text-yellow-800';
      case 'absent':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredAttendance = teamData?.attendance?.filter((record: TeamAttendanceRecord) => {
    if (statusFilter === 'all') return true;
    return record.status === statusFilter;
  }) || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Team Attendance</h1>
          <p className="text-gray-600 mt-1">Monitor your team's attendance</p>
        </div>
        <div className="flex items-center gap-4">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border rounded-lg px-4 py-2"
            max={new Date().toISOString().split('T')[0]}
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Employees</p>
                <p className="text-2xl font-bold">{teamData?.summary?.total || 0}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Present</p>
                <p className="text-2xl font-bold text-green-600">{teamData?.summary?.present || 0}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                <span className="text-green-600 text-lg">✓</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Late</p>
                <p className="text-2xl font-bold text-yellow-600">{teamData?.summary?.late || 0}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Absent</p>
                <p className="text-2xl font-bold text-red-600">{teamData?.summary?.absent || 0}</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                <span className="text-red-600 text-lg">✕</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filter by Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button
              variant={statusFilter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter('all')}
            >
              All ({teamData?.summary?.total || 0})
            </Button>
            <Button
              variant={statusFilter === 'present' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter('present')}
              className={statusFilter === 'present' ? 'bg-green-600 hover:bg-green-700' : ''}
            >
              Present ({teamData?.summary?.present || 0})
            </Button>
            <Button
              variant={statusFilter === 'late' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter('late')}
              className={statusFilter === 'late' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
            >
              Late ({teamData?.summary?.late || 0})
            </Button>
            <Button
              variant={statusFilter === 'absent' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter('absent')}
              className={statusFilter === 'absent' ? 'bg-red-600 hover:bg-red-700' : ''}
            >
              Absent ({teamData?.summary?.absent || 0})
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Attendance Table */}
      <Card>
        <CardHeader>
          <CardTitle>
            Attendance Details - {new Date(selectedDate).toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4">Employee ID</th>
                  <th className="text-left p-4">Name</th>
                  <th className="text-left p-4">Department</th>
                  <th className="text-left p-4">Check-in</th>
                  <th className="text-left p-4">Check-out</th>
                  <th className="text-center p-4">Total Hrs</th>
                  <th className="text-left p-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendance.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center p-8 text-gray-500">
                      No records found for selected filter
                    </td>
                  </tr>
                ) : (
                  filteredAttendance.map((record: TeamAttendanceRecord, index: number) => {
                    // Logic to calculate Total Hours on frontend if missing from backend (fallback for old records)
                    let displayTotalHours = '-';
                    if (record.totalHours) {
                      displayTotalHours = `${record.totalHours.toFixed(1)}h`;
                    } else if (record.checkInTime && record.checkOutTime) {
                      const start = new Date(record.checkInTime).getTime();
                      const end = new Date(record.checkOutTime).getTime();
                      const diff = (end - start) / (1000 * 60 * 60);
                      displayTotalHours = `${diff.toFixed(1)}h`;
                    } else if (record.workingHours > 0) {
                      // Fallback for very old records: assume workingHours + 1 (if strict rule was applied) 
                      // or just show workingHours if we can't be sure. 
                      // Safest is to just show workingHours if checkOutTime is missing but workingHours exists (rare case)
                      displayTotalHours = `${record.workingHours.toFixed(1)}h`;
                    }

                    return (
                      <tr key={index} className="border-b hover:bg-gray-50">
                        <td className="p-4">{record.employeeId}</td>
                        <td className="p-4 font-medium">{record.name}</td>
                        <td className="p-4">{record.department}</td>
                        <td className="p-4">
                          {record.checkInTime
                            ? new Date(record.checkInTime).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                            : '-'}
                        </td>
                        <td className="p-4">
                          {record.checkOutTime
                            ? new Date(record.checkOutTime).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })
                            : '-'}
                        </td>
                        <td className="p-4 text-center font-bold text-blue-700">
                          {displayTotalHours}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                              record.status
                            )}`}
                          >
                            {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}