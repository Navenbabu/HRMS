import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <div className="flex items-center justify-center min-h-screen p-4">
        <Outlet />
      </div>
    </div>
  );
}