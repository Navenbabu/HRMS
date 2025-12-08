import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import attendanceService from '@/services/attendance.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function MyAttendancePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [todayStatus, setTodayStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    fetchTodayStatus();
  }, []);

  const fetchTodayStatus = async () => {
    try {
      setLoading(true);
      const data = await attendanceService.getTodayStatus();
      setTodayStatus(data);
    } catch (error) {
      console.error('Failed to fetch today status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      setChecking(true);

      // Get current location (optional)
      const location = await getCurrentLocation();

      await attendanceService.checkIn(location);

      toast({
        title: 'Success!',
        description: 'Checked in successfully',
      });

      // Refresh status
      fetchTodayStatus();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to check in',
        variant: 'destructive',
      });
    } finally {
      setChecking(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setChecking(true);

      const location = await getCurrentLocation();

      await attendanceService.checkOut(location);

      toast({
        title: 'Success!',
        description: 'Checked out successfully',
      });

      fetchTodayStatus();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to check out',
        variant: 'destructive',
      });
    } finally {
      setChecking(false);
    }
  };

  const getCurrentLocation = (): Promise<any> => {
    return new Promise((resolve) => {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              address: 'Current Location'
            });
          },
          () => {
            // If location fails, just resolve without location
            resolve(undefined);
          }
        );
      } else {
        resolve(undefined);
      }
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const attendance = todayStatus?.attendance;
  const hasCheckedIn = todayStatus?.hasCheckedIn;
  const hasCheckedOut = todayStatus?.hasCheckedOut;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">My Attendance</h1>
        <p className="text-gray-600 mt-1">Mark your attendance and view history</p>
      </div>

      {/* Check-in/Check-out Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Today's Attendance
            <span className="text-sm font-normal text-gray-500 ml-auto">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status Display */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4">
              <div className="text-sm text-gray-600">Status</div>
              <div className="text-lg font-bold mt-1 flex items-center gap-2">
                {!hasCheckedIn && (
                  <>
                    <XCircle className="w-5 h-5 text-red-500" />
                    <span className="text-red-600">Not Checked In</span>
                  </>
                )}
                {hasCheckedIn && !hasCheckedOut && (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-green-600 capitalize">{attendance?.status || 'Present'}</span>
                  </>
                )}
                {hasCheckedOut && (
                  <>
                    <CheckCircle className="w-5 h-5 text-blue-500" />
                    <span className="text-blue-600">Completed</span>
                  </>
                )}
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="text-sm text-gray-600">Check-in Time</div>
              <div className="text-lg font-bold mt-1">
                {attendance?.checkInTime
                  ? new Date(attendance.checkInTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
                  : '-'
                }
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="text-sm text-gray-600">Check-out Time</div>
              <div className="text-lg font-bold mt-1">
                {attendance?.checkOutTime
                  ? new Date(attendance.checkOutTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
                  : '-'
                }
              </div>
            </div>
          </div>

          {/* Working Hours */}
          {hasCheckedOut && attendance?.workingHours && (
            <div className="border-t pt-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="text-sm text-gray-600">Working Hours:</span>
                <span className="font-bold text-blue-600">{attendance.workingHours.toFixed(1)} hours</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="border-t pt-4 flex gap-4">
            {!hasCheckedIn && (
              <Button
                onClick={handleCheckIn}
                disabled={checking}
                className="flex-1 bg-green-600 hover:bg-green-700"
                size="lg"
              >
                <CheckCircle className="w-5 h-5 mr-2" />
                {checking ? 'Checking In...' : 'Check In'}
              </Button>
            )}

            {hasCheckedIn && !hasCheckedOut && (
              <Button
                onClick={handleCheckOut}
                disabled={checking}
                className="flex-1 bg-red-600 hover:bg-red-700"
                size="lg"
              >
                <XCircle className="w-5 h-5 mr-2" />
                {checking ? 'Checking Out...' : 'Check Out'}
              </Button>
            )}

            {hasCheckedOut && (
              <div className="flex-1 text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-blue-700 font-medium">
                  ✓ Attendance marked for today
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Info Message */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <p className="text-sm text-blue-700">
            <strong>Note:</strong> Check-in after 10:15 AM will be marked as "late".
            Working hours are automatically calculated (excluding 1 hour lunch break).
          </p>
        </CardContent>
      </Card>
    </div>
  );
}