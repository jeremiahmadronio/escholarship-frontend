import { apiClient } from './client';

export interface ScholarshipRequirementPayload {
  docCode: string;
  label: string;
  isCustom: boolean;
}

export interface CreateScholarshipPayload {
  title: string;
  description?: string;
  slotsAvailable?: number;
  applicationStart?: string;
  applicationEnd?: string;
  tuitionSubsidy?: number;
  monthlyAllowance?: number;
  bookAllowance?: number;
  enforceMinGwa: boolean;
  minGwa?: number;
  maxHouseholdIncome?: number;
  yearLevel: string;
  targetCourses: string[];
  prioritySectors: string[];
  requirements: ScholarshipRequirementPayload[];
  essayPrompts: string[];
  publish: boolean;
}

export interface ScholarshipResponse {
  id: number;
  title: string;
  description: string | null;
  slotsAvailable: number | null;
  applicationStart: string | null;
  applicationEnd: string | null;
  tuitionSubsidy: number | null;
  monthlyAllowance: number | null;
  bookAllowance: number | null;
  enforceMinGwa: boolean;
  minGwa: number | null;
  maxHouseholdIncome: number | null;
  yearLevel: string;
  residencyType: string;
  status: string;
  publishedAt: string | null;
  createdAt: string;
  targetCourses: string[];
  prioritySectors: string[];
  requirements: Array<{
    id: number;
    docCode: string;
    label: string;
    isCustom: boolean;
    sortOrder: number;
  }>;
  essayPrompts: Array<{
    id: number;
    prompt: string;
    maxWords: number;
    sortOrder: number;
  }>;
}

export const providerScholarshipApi = {
  createScholarship: (payload: CreateScholarshipPayload) =>
    apiClient.post<ScholarshipResponse>('/provider/scholarships', payload),
};
