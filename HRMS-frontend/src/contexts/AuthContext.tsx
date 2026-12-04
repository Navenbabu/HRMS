
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginCredentials, UserRole } from '@/types/auth.types';
import { LocalStorage } from '@/lib/localStorage';
import api from '@/lib/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; message?: string; mustChangePassword?: boolean }>;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: UserRole | UserRole[]) => boolean;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = LocalStorage.getAuthToken();
    const savedUser = LocalStorage.getUser();

    if (token && savedUser) {
      setUser(savedUser);
      setIsAuthenticated(true);
    }

    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginCredentials): Promise<{ success: boolean; message?: string; mustChangePassword?: boolean }> => {
    try {
      const response = await api.post('/auth/login', credentials);
      const { token, user: apiUser } = response.data.data;

      const userToSave: User = {
        ...apiUser,
        id: apiUser._id || apiUser.id,
        fullName: apiUser.employee?.firstName
          ? `${apiUser.employee.firstName} ${apiUser.employee.lastName}`
          : apiUser.username,
        isActive: apiUser.isActive ?? true,
      };

      LocalStorage.setAuthToken(token);
      LocalStorage.setUser(userToSave);

      setUser(userToSave);
      setIsAuthenticated(true);

      return {
        success: true,
        mustChangePassword: apiUser.mustChangePassword || false,
      };
    } catch (error: any) {
      console.error('Login error:', error);
      const message = error.response?.data?.error || 'Login failed. Please check your credentials.';
      return { success: false, message };
    }
  };

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      LocalStorage.setUser(updatedUser);
    }
  };

  const logout = () => {
    api.post('/auth/logout').catch(err => console.error('Logout error', err));

    LocalStorage.removeAuthToken();
    LocalStorage.removeUser();
    setUser(null);
    setIsAuthenticated(false);
  };

  const hasPermission = (permission: string): boolean => {
    if (!user) return false;

    // Super Admin and Admin have all frontend permissions.
    if (user.role === 'super_admin' || user.role === 'admin') return true;

    // Explicit user permissions take priority when present.
    if (user.permissions?.includes(permission)) return true;

    const rolePermissions: Record<string, string[]> = {
      hr_admin: [
        'employees.*',
        'attendance.*',
        'leave.*',
        'payroll.*',
        'performance.*',
        'documents.*',
        'grievances.*',
        'reports.*',
      ],
      manager: [
        'employees.read',
        'attendance.team',
        'leave.approve',
        'performance.review',
        'documents.view',
        'reports.team',
      ],
      employee: [
        'profile.*',
        'attendance.self',
        'leave.apply',
        'payslip.view',
        'documents.self',
        'grievance.submit',
      ],
    };

    const userPermissions = rolePermissions[user.role] || [];

    return userPermissions.some(p => {
      if (p.endsWith('.*')) {
        const module = p.replace('.*', '');
        return permission.startsWith(`${module}.`);
      }

      return p === permission;
    });
  };

  const hasRole = (role: UserRole | UserRole[]): boolean => {
    if (!user) return false;

    if (Array.isArray(role)) {
      return role.includes(user.role);
    }

    return user.role === role;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        logout,
        hasPermission,
        hasRole,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
