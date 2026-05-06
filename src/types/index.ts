export type Role = 'ADMIN' | 'PROVIDER' | 'STUDENT';

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  timestamp: string;
}

export interface ErrorResponse {
  success: false;
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors?: Record<string, string>;
  timestamp: string;
}

export interface LandingScholarship {
  id: number;
  category: string;
  badge: string;
  title: string;
  provider: string;
  tuition: string;
  allowance: string;
  slots: string;
  deadline: string;
  reqGrade: number;
  reqGradeText: string;
  incomeLimit: string;
  description: string;
  courses: string[];
  requirements: string[];
  contactEmail: string;
  contactPhone: string;
}

export interface FaqItem {
  q: string;
  a: string;
}
