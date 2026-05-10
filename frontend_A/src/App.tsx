import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { PublicRoute } from "./components/layout/PublicRoute";
import { MainLayout } from "./components/layout/MainLayout";
import { AdminRoute } from "./components/layout/AdminRoute";
import { AdminLayout } from "./components/layout/AdminLayout";
import { Login } from "./pages/Login";
import { LoginSuccess } from "./pages/LoginSuccess";
import { Signup } from "./pages/Signup";
import { ForgotPassword } from "./pages/ForgotPassword";
import { ResetPassword } from "./pages/ResetPassword";
import { Splash } from "./pages/Splash";
import { Settings } from "./pages/Settings";
import { Privacy } from "./pages/Privacy";
import { SavedContent } from "./pages/SavedPage";
import { JobsBoard } from "./pages/JobsBoard";
import { JobDetails } from "./pages/JobDetails";
import { SharedContent } from "./pages/SharedContent";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import SetupProfile from "./pages/SetupProfile";
import RequestAccess from "./pages/employer/RequestAccess";
import EmployerRegister from "./pages/employer/EmployerRegister";
import EmployerSetup from "./pages/employer/EmployerSetup";
import EmployerProfile from "./pages/employer/EmployerProfile";
import EmployerDashboard from "./pages/employer/EmployerDashboard";
import PostJob from "./pages/employer/PostJob";
import ManageProject from "./pages/employer/ManageProject";
import EditProject from "./pages/employer/EditProject";
import FreelancerProfile from "./pages/employer/FreelancerProfile";
import AppliedProjects from "./pages/freelancer/AppliedProjects";
import FreelancerDashboard from "./pages/freelancer/FreelancerDashboard";
import { AdminOverview } from "./pages/admin/AdminOverview";
import { AdminUsers } from "./pages/admin/AdminUsers";
import { AdminJobs } from "./pages/admin/AdminJobs";
import { AdminGroups } from "./pages/admin/AdminGroups";
import { useSelector } from "react-redux";
import type { RootState } from "./store/store";

function App() {
  const user = useSelector((state: RootState) => state.auth.user);

  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/login-success" element={<LoginSuccess />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/employer/request-access" element={<RequestAccess />} />
        <Route path="/employer/register" element={<EmployerRegister />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          {/* Profile */}
          <Route path="/profile" element={user?.role === "employer" ? <EmployerProfile /> : <Profile />} />
          <Route path="/edit-profile" element={<EditProfile />} />
          <Route path="/setup-profile" element={<SetupProfile />} />
          <Route path="/bookmarks" element={<SavedContent />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/privacy" element={<Privacy />} />
          {/* Jobs */}
          <Route path="/jobs" element={<JobsBoard />} />
          <Route path="/jobs/:jobId" element={<JobDetails />} />
          <Route path="/shared/:id" element={<SharedContent />} />
          {/* Employer */}
          <Route path="/employer/setup" element={<EmployerSetup />} />
          <Route path="/employer-dashboard" element={<EmployerDashboard />} />
          <Route path="/post-job" element={<PostJob />} />
          <Route path="/manage-project/:id" element={<ManageProject />} />
          <Route path="/edit-project/:id" element={<EditProject />} />
          <Route path="/freelancer-profile/:id" element={<FreelancerProfile />} />
          <Route path="/applied-projects" element={<AppliedProjects />} />
          <Route path="/freelancer-dashboard" element={<FreelancerDashboard />} />
        </Route>
      </Route>

      {/* Admin */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="jobs" element={<AdminJobs />} />
          <Route path="groups" element={<AdminGroups />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
