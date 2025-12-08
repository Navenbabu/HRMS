import { useAuth } from '@/contexts/AuthContext';
import EmployeeDashboardPage from './EmployeeDashboardPage';
import AdminDashboardPage from './AdminDashboardPage';

export default function DashboardPage() {
  const { user } = useAuth();

  // Route to appropriate dashboard based on role
  if (user?.role === 'employee') {
    return <EmployeeDashboardPage />;
  }

  // Default to admin dashboard for admin, hr_admin, manager
  return <AdminDashboardPage />;
}