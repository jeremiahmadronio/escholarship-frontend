import { Navigate, Route, Routes } from 'react-router-dom';
import LandingPage from '../features/landing/LandingPage';
import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';
import CompleteProfilePage from '../features/auth/CompleteProfilePage';
import ForgotPasswordPage from '../features/auth/ForgotPasswordPage';
import MainLayout from '../layouts/MainLayout';
import StudentDashboardPage from '../features/student/StudentDashboardPage';
import ProviderDashboardPage from '../features/provider/ProviderDashboardPage';
import ProviderCreateScholarshipPage from '../features/provider/ProviderCreateScholarshipPage';
import ProviderScholarshipsPage from '../features/provider/ProviderScholarshipsPage';
import ProviderScholarshipDetailsPage from '../features/provider/ProviderScholarshipDetailsPage';
import AdminDashboardPage from '../features/admin/AdminDashboardPage';
import ProviderAccountsPage from '../features/admin/ProviderAccountsPage';
import ProviderDetailsPage from '../features/admin/ProviderDetailsPage';
import StudentDetailsPage from '../features/admin/StudentDetailsPage';
import UserAccountsPage from '../features/admin/UserAccountsPage';
import AuditTrailPage from '../features/admin/AuditTrailPage';
import AdminReportsPage from '../features/admin/AdminReportsPage';
import { ArchiveManagementPage } from '../features/admin/ArchiveManagementPage';
import AdminSettingsPage from '../features/admin/AdminSettingsPage';
import PagePlaceholder from '../components/ui/PagePlaceholder';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Portal */}
      <Route path="/" element={<LandingPage />} />

      {/* Authentication */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/complete-profile" element={<CompleteProfilePage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Student Portal */}
      <Route path="/student" element={<MainLayout role="STUDENT" />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboardPage />} />
        <Route
          path="scholarships"
          element={
            <PagePlaceholder
              title="Browse Scholarships"
              description="Discover and filter verified scholarship programs."
            />
          }
        />
        <Route
          path="saved"
          element={
            <PagePlaceholder
              title="Saved Scholarships"
              description="Review bookmarked programs before applying."
            />
          }
        />
        <Route
          path="applications"
          element={
            <PagePlaceholder
              title="My Applications"
              description="Track submitted applications and provider feedback."
            />
          }
        />
        <Route
          path="compliance"
          element={
            <PagePlaceholder
              title="My Compliance"
              description="Manage renewal documents and scholar compliance."
            />
          }
        />
        <Route
          path="settings"
          element={
            <PagePlaceholder
              title="Account Settings"
              description="Update your student profile, password, and security settings."
            />
          }
        />
      </Route>

      {/* Provider Portal */}
      <Route path="/provider" element={<MainLayout role="PROVIDER" />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ProviderDashboardPage />} />
        <Route
          path="programs"
          element={<ProviderScholarshipsPage />}
        />
        <Route
          path="programs/:scholarshipId"
          element={<ProviderScholarshipDetailsPage />}
        />
        <Route
          path="programs/:scholarshipId/edit"
          element={<ProviderCreateScholarshipPage />}
        />
        <Route
          path="programs/create"
          element={<ProviderCreateScholarshipPage />}
        />
        <Route
          path="applicants"
          element={
            <PagePlaceholder
              title="Applicant Pipeline"
              description="Review, screen, and approve student applications."
            />
          }
        />
        <Route
          path="scholars"
          element={
            <PagePlaceholder
              title="Active Scholars"
              description="Monitor awarded scholars and disbursement compliance."
            />
          }
        />
        <Route
          path="settings"
          element={
            <PagePlaceholder
              title="Account Settings"
              description="Manage your organization profile and security settings."
            />
          }
        />
      </Route>

      {/* Admin Portal */}
      <Route path="/admin" element={<MainLayout role="ADMIN" />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="providers" element={<ProviderAccountsPage />} />
        <Route path="providers/:providerId" element={<ProviderDetailsPage />} />
        <Route path="users" element={<UserAccountsPage />} />
        <Route path="users/:studentId" element={<StudentDetailsPage />} />
        <Route path="archive" element={<ArchiveManagementPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="audit" element={<AuditTrailPage />} />
        <Route
          path="settings"
          element={<AdminSettingsPage />}
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
