import { User } from '@/types/auth.types';

const STORAGE_KEYS = {
  AUTH_TOKEN: 'hrms_auth_token',
  USER: 'hrms_user',
  EMPLOYEES: 'hrms_employees',
  DEPARTMENTS: 'hrms_departments',
  DESIGNATIONS: 'hrms_designations',
  GRADES: 'hrms_grades',
  ATTENDANCE: 'hrms_attendance',
  LEAVE_APPLICATIONS: 'hrms_leave_applications',
  LEAVE_BALANCES: 'hrms_leave_balances',
  PAYROLL_RUNS: 'hrms_payroll_runs',
  PAYSLIPS: 'hrms_payslips',
  PERFORMANCE_REVIEWS: 'hrms_performance_reviews',
  DOCUMENTS: 'hrms_documents',
  GRIEVANCES: 'hrms_grievances',
  GRIEVANCE_RESPONSES: 'hrms_grievance_responses',
  SERVICE_BOOK: 'hrms_service_book',
  AUDIT_LOGS: 'hrms_audit_logs',
  USERS: 'hrms_users',
} as const;

export class LocalStorage {
  static get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error getting ${key} from localStorage:`, error);
      return null;
    }
  }

  static set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting ${key} in localStorage:`, error);
    }
  }

  static remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing ${key} from localStorage:`, error);
    }
  }

  static clear(): void {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }

  static getAuthToken(): string | null {
    return this.get<string>(STORAGE_KEYS.AUTH_TOKEN);
  }

  static setAuthToken(token: string): void {
    this.set(STORAGE_KEYS.AUTH_TOKEN, token);
  }

  static removeAuthToken(): void {
    this.remove(STORAGE_KEYS.AUTH_TOKEN);
  }

  static getUser(): User | null {
    return this.get<User>(STORAGE_KEYS.USER);
  }

  static setUser(user: User): void {
    this.set(STORAGE_KEYS.USER, user);
  }

  static removeUser(): void {
    this.remove(STORAGE_KEYS.USER);
  }
}

export { STORAGE_KEYS };