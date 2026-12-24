import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { memberPortalEnabled } from "@/config/member.config";

// Layouts & guards
import AdminLayout from "./layouts/AdminLayout";
import UserLayout from "./layouts/UserLayout";
import AdminRoute from "@/components/routing/AdminRoute";
import UserRoute from "@/components/routing/UserRoute";
import ErrorPage from "@/pages/ErrorPage/ErrorPage";

// Public pages
const Home = lazy(() => import("@/pages/Home/Home"));
const TermsAndConditions = lazy(() => import("@/pages/TermsAndConditions/TermsAndConditions"));

// Auth – admin
import AdminLogin from "@/pages/AdminLogin/AdminLogin";
import AdminSignup from "@/pages/AdminSignup/AdminSignup";
import AdminOtp from "@/pages/AdminOtp/AdminOtp";
import AdminForgotPassword from "@/pages/AdminForgotPassword/AdminForgotPassword";
import AdminForgotPasswordOtp from "@/pages/AdminForgotPasswordOtp/AdminForgotPasswordOtp";
import AdminResetPassword from "@/pages/AdminResetPassword/AdminResetPassword";

// Auth – member
const MemberRegister = lazy(() => import("@/pages/MemberRegister/MemberRegister"));
import MemberForgotPassword from "@/pages/MemberForgotPassword/MemberForgotPassword";
import MemberForgotPasswordOtp from "@/pages/MemberForgotPasswordOtp/MemberForgotPasswordOtp";
import MemberResetPassword from "@/pages/MemberResetPassword/MemberResetPassword";

// Admin area
const Plans = lazy(() => import("@/pages/Plans/Plans"));
const Dashboard = lazy(() => import("@/pages/Dashboard/Dashboard"));
const AllMembers = lazy(() => import("@/pages/AllMembers/AllMembers"));
const Expenses = lazy(() => import("@/pages/Expenses/Expenses"));
const Invoices = lazy(() => import("@/pages/Invoices/Invoices"));
const Analytics = lazy(() => import("@/pages/Analytics/Analytics"));
const Birthdays = lazy(() => import("@/pages/Birthdays/Birthdays"));
const ApprovalRequests = lazy(() => import("@/pages/ApprovalRequests/ApprovalRequests"));

// Member area
const MemberDashboard = lazy(() => import("@/pages/MemberDashboard/MemberDashboard"));
const MemberSubscriptions = lazy(() => import("@/pages/MemberSubscriptions/MemberSubscriptions"));

// Lazy-loaded (large exercise catalog)
const WorkoutGuideIndex = lazy(() => import("@/pages/WorkoutGuideIndex/WorkoutGuideIndex"));
const WorkoutGuideDetail = lazy(() => import("@/pages/WorkoutGuideDetail/WorkoutGuideDetail"));

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      {["about", "programs", "gallery", "membership", "contact"].map(page => (
        <Route key={page} path={"/" + page} element={<Home key={page} />} />
      ))}
      <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
      <Route path="/workout-guide" element={<Suspense fallback={null}><WorkoutGuideIndex /></Suspense>} />
      <Route path="/workout-guide/demo" element={<Navigate to="/workout-guide/bench-press" replace />} />
      <Route path="/workout-guide/:slug" element={<Suspense fallback={null}><WorkoutGuideDetail /></Suspense>} />

      {/* Admin auth */}
      <Route path="/dashboardpanel" element={<AdminLogin />} />
      {import.meta.env.DEV && <Route path="/admin-signup" element={<AdminSignup />} />}
      <Route path="/dashpanel" element={<Navigate to="/dashboardpanel" replace />} />
      <Route path="/dash-panel" element={<Navigate to="/dashboardpanel" replace />} />
      <Route path="/dashboard" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/forgot-password" element={<AdminForgotPassword />} />
      {import.meta.env.DEV && <Route path="/otp-verification" element={<AdminOtp />} />}
      <Route path="/forgot-password/otp-verification" element={<AdminForgotPasswordOtp />} />
      <Route path="/reset-password" element={<AdminResetPassword />} />

      {/* Member auth */}
      <Route path="/user-register" element={<MemberRegister />} />
      {memberPortalEnabled && <>
        <Route path="/user-login" element={<Home openLoginOnLoad />} />
        <Route path="/user-forgot-password" element={<MemberForgotPassword />} />
        <Route path="/user-forgot-password/otp-verification" element={<MemberForgotPasswordOtp />} />
        <Route path="/user-reset-password" element={<MemberResetPassword />} />
      </>}

      {/* Admin area */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
        errorElement={<ErrorPage />}
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="plans" element={<Plans />} />
        <Route path="members" element={<AllMembers />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="finance" element={<Analytics />} />
        <Route path="birthdays" element={<Birthdays />} />
        <Route path="approval-requests" element={<ApprovalRequests />} />
      </Route>

      <Route path="/manager" element={<AdminRoute role="manager"><AdminLayout /></AdminRoute>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="approval-requests" element={<ApprovalRequests />} />
      </Route>

      {/* Member area */}
      {memberPortalEnabled && <Route
        path="/user"
        element={
          <UserRoute>
            <UserLayout />
          </UserRoute>
        }
        errorElement={<ErrorPage />}
      >
        <Route path="dashboard" element={<MemberDashboard />} />
        <Route path="subscriptions" element={<MemberSubscriptions />} />
      </Route>}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

