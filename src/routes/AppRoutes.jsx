import { Route, Routes } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import NotFound from "../components/UI/NotFound";
import AuthForm from "../pages/auth/AuthForm";
import ChangePasswordPage from "../pages/auth/ChangePasswordPage";
import RegistrationPage from "../pages/auth/RegistrationPage";
import Dashboard from "../pages/dashboard/Dashboard";
import CompleteProfilePage from "../pages/members/CompleteProfilePage";
import MemberHomePage from "../pages/members/MemberHomePage";
import MembershipCardPage from "../pages/members/MembershipCardPage";
import LandingPage from "../pages/LandingPage.jsx";
import StaffCheckInPage from "../pages/staff/StaffCheckInPage";
import StaffMembersPage from "../pages/staff/StaffMembersPage";
import StaffNotificationsPage from "../pages/staff/StaffNotificationsPage";
import StaffPackagesPage from "../pages/staff/StaffPackagesPage";
import { GuestRoute, ProtectedRoute } from "./ProtectedRoute";
import UserProfile from "../pages/members/UserProfile";

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<GuestRoute><LandingPage /></GuestRoute>} />
            <Route path="/auth" element={<GuestRoute><AuthForm /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><RegistrationPage /></GuestRoute>} />
            <Route
                path="/change-password"
                element={
                    <ProtectedRoute allowPasswordChange>
                        <ChangePasswordPage />
                    </ProtectedRoute>
                }
            />
            <Route path="/complete-profile" element={
                <ProtectedRoute>
                    <CompleteProfilePage />
                </ProtectedRoute>
            } />
            <Route element={
                <ProtectedRoute>
                    <AppLayout />
                </ProtectedRoute>
            }>
                <Route path="/dashboard" element={
                    <ProtectedRoute requireStaff>
                        <Dashboard />
                    </ProtectedRoute>
                } />
                <Route path="/membership-card" element={
                    <ProtectedRoute requireProfile>
                        <MemberHomePage />
                    </ProtectedRoute>
                } />
                <Route path="/member" element={
                    <ProtectedRoute requireProfile>
                        <MemberHomePage />
                    </ProtectedRoute>
                } />
                <Route path="/membership-history" element={
                    <ProtectedRoute requireProfile>
                        <MembershipCardPage />
                    </ProtectedRoute>
                } />
                <Route path="/staff/members" element={
                    <ProtectedRoute requireStaff>
                        <StaffMembersPage />
                    </ProtectedRoute>
                } />
                <Route path="/profile/:id" element={
                    <ProtectedRoute requireStaff>
                        <UserProfile />
                    </ProtectedRoute>
                } />
                <Route path="/staff/packages" element={
                    <ProtectedRoute requireStaff>
                        <StaffPackagesPage />
                    </ProtectedRoute>
                } />
                <Route path="/staff/notifications" element={
                    <ProtectedRoute requireStaff>
                        <StaffNotificationsPage />
                    </ProtectedRoute>
                } />
                <Route path="/staff/check-in" element={
                    <ProtectedRoute requireStaff>
                        <StaffCheckInPage />
                    </ProtectedRoute>
                } />
                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    );
}

export default AppRoutes;
