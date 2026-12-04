
export type UserRole = 'super_admin' | 'admin' | 'hr_admin' | 'manager' | 'employee';

export interface Permission {
  id: string;
  name: string;
  code: string;
  module: string;
}

export interface Role {
  id: string;
  name: string;
  code: UserRole;
  permissions: string[];
  description: string;
}

export interface User {
  _id?: string;
  id: string;
  employeeId?: string | any;
  username: string;
  email: string;
  role: UserRole;
  department?: string;
  designation?: string;
  fullName?: string;
  avatar?: string;
  isActive?: boolean;
  lastLogin?: string;
  createdAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}
