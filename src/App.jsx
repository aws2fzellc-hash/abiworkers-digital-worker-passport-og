import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import { Navigate } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import AppShell from '@/components/AppShell';
import AuthLanguage from '@/components/AuthLanguage';
import Login from './pages/Login';
import Landing from './pages/Landing';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Mfa from './pages/Mfa';
import Home from './pages/Home';
import StaffRoute from '@/components/StaffRoute';
import AgencyRoute from '@/components/AgencyRoute';
import PassportEdit from './pages/PassportEdit';
import Documents from './pages/Documents';
import Console from './pages/Console';
import WorkerDetail from './pages/WorkerDetail';
import Agencies from './pages/Agencies';
import Team from './pages/Team';
import Reports from './pages/Reports';
import Announcements from './pages/Announcements';
import ReadyApplicants from './pages/ReadyApplicants';
import JobOrders from './pages/JobOrders';
import JobOrderEdit from './pages/JobOrderEdit';
import JobOrderDetail from './pages/JobOrderDetail';
import OfferLetterPage from './pages/OfferLetterPage';
import AgencyPortal from './pages/AgencyPortal';
import AgencyJobEdit from './pages/AgencyJobEdit';
import AgencyJobDetail from './pages/AgencyJobDetail';
import CancelledApplicants from './pages/CancelledApplicants';
import SupplyPortal from './pages/SupplyPortal';
import SellerPortal from './pages/SellerPortal';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route element={<AuthLanguage />}>
        <Route path="/login" element={<Landing />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/mfa" element={<Mfa />} />
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<Home />} />
          <Route path="/passport/edit" element={<PassportEdit />} />
          <Route path="/documents/:id" element={<Documents />} />
          <Route element={<AgencyRoute />}>
            <Route path="/agency" element={<AgencyPortal />} />
            <Route path="/agency/supply" element={<SupplyPortal />} />
            <Route path="/agency/seller" element={<SellerPortal />} />
            <Route path="/agency/jobs/new" element={<AgencyJobEdit />} />
            <Route path="/agency/jobs/:id" element={<AgencyJobDetail />} />
            <Route path="/agency/jobs/:id/edit" element={<AgencyJobEdit />} />
          </Route>
          <Route element={<StaffRoute />}>
            <Route path="/console" element={<Console />} />
            <Route path="/console/worker/:id" element={<WorkerDetail />} />
            <Route path="/console/ready" element={<ReadyApplicants />} />
            <Route path="/console/jobs" element={<JobOrders />} />
            <Route path="/console/jobs/new" element={<JobOrderEdit />} />
            <Route path="/console/jobs/:id" element={<JobOrderDetail />} />
            <Route path="/console/jobs/:id/edit" element={<JobOrderEdit />} />
            <Route path="/console/offer/:candidateId" element={<OfferLetterPage />} />
          </Route>
          <Route element={<StaffRoute adminOnly />}>
            <Route path="/console/cancelled" element={<CancelledApplicants />} />
            <Route path="/console/reports" element={<Reports />} />
            <Route path="/console/agencies" element={<Agencies />} />
            <Route path="/console/announcements" element={<Announcements />} />
            <Route path="/console/team" element={<Team />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App
