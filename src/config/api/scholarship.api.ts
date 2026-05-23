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

export interface ProviderScholarshipKpi {
  publishedPrograms: number;
  draftPrograms: number;
  pausedPrograms: number;
  closedPrograms: number;
  totalSlotsOffered: number;
  totalApplicants: number;
  filledSlots: number;
  slotUtilizationPercent: number;
}

export interface ProviderScholarshipSummary {
  id: number;
  title: string;
  status: string;
  slotsAvailable: number | null;
  filledSlots: number;
  applicantCount: number;
  applicationStart: string | null;
  applicationEnd: string | null;
  yearLevel: string;
  targetCourses: string[];
  createdAt: string;
}

export interface StudentScholarshipSummary {
  id: number;
  title: string;
  description: string | null;
  providerName: string;
  organizationType: string;
  tuitionSubsidy: number | null;
  monthlyAllowance: number | null;
  bookAllowance: number | null;
  enforceMinGwa: boolean;
  minGwa: number | null;
  slotsAvailable: number | null;
  slotsLeft: number;
  applicationStart: string | null;
  applicationEnd: string | null;
  yearLevel: string;
  targetCourses: string[];
  prioritySectors: string[];
  eligible: boolean;
  matchScore: number;
  matchReasons: string[];
  ineligibleReasons: string[];
  saved: boolean;
}

export interface StudentScholarshipDetail {
  id: number;
  title: string;
  description: string | null;
  providerName: string;
  organizationType: string;
  providerWebsite: string | null;
  tuitionSubsidy: number | null;
  monthlyAllowance: number | null;
  bookAllowance: number | null;
  enforceMinGwa: boolean;
  minGwa: number | null;
  maxHouseholdIncome: number | null;
  slotsAvailable: number | null;
  slotsLeft: number;
  applicationStart: string | null;
  applicationEnd: string | null;
  yearLevel: string;
  residencyType: string;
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
  eligible: boolean;
  matchScore: number;
  matchReasons: string[];
  ineligibleReasons: string[];
  saved: boolean;
}

export const studentScholarshipApi = {
  browseScholarships: () =>
    apiClient.get<StudentScholarshipSummary[]>('/student/scholarships'),
  listSavedScholarships: () =>
    apiClient.get<StudentScholarshipSummary[]>('/student/scholarships/saved'),
  getScholarshipDetails: (id: number) =>
    apiClient.get<StudentScholarshipDetail>(`/student/scholarships/${id}`),
  saveScholarship: (id: number) =>
    apiClient.post<void>(`/student/scholarships/${id}/save`),
  unsaveScholarship: (id: number) =>
    apiClient.delete<void>(`/student/scholarships/${id}/save`),
};

export const providerScholarshipApi = {
  getKpis: () =>
    apiClient.get<ProviderScholarshipKpi>('/provider/scholarships/kpis'),
  listScholarships: () =>
    apiClient.get<ProviderScholarshipSummary[]>('/provider/scholarships'),
  getScholarship: (id: number) =>
    apiClient.get<ScholarshipResponse>(`/provider/scholarships/${id}`),
  createScholarship: (payload: CreateScholarshipPayload) =>
    apiClient.post<ScholarshipResponse>('/provider/scholarships', payload),
  updateScholarship: (id: number, payload: CreateScholarshipPayload) =>
    apiClient.put<ScholarshipResponse>(`/provider/scholarships/${id}`, payload),
  updateStatus: (id: number, status: 'PUBLISHED' | 'CLOSED' | 'ARCHIVED') =>
    apiClient.patch<ProviderScholarshipSummary>(
      `/provider/scholarships/${id}/status`,
      { status }
    ),
  duplicateScholarship: (id: number) =>
    apiClient.post<ProviderScholarshipSummary>(
      `/provider/scholarships/${id}/duplicate`
    ),
  deleteScholarship: (id: number) =>
    apiClient.delete<void>(`/provider/scholarships/${id}`),
};
