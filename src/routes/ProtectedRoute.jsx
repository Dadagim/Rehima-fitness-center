import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../AuthContext.jsx";

export function ProtectedRoute({
    children,
    requireStaff = false,
    requireProfile = false,
    allowPasswordChange = false,
}) {
    const { user, access } = useContext(AuthContext);

    if (!user || !access) {
        return <Navigate to="/auth" replace />;
    }

    if (user.must_change_password && !allowPasswordChange) {
        return <Navigate to="/change-password" replace />;
    }

    if (requireStaff && !user.is_staff && !user.is_superuser) {
        return <Navigate to={user.profile_complete ? "/member" : "/complete-profile"} replace />;
    }

    if (requireProfile && !user.is_staff && !user.is_superuser && !user.profile_complete) {
        return <Navigate to="/complete-profile" replace />;
    }

    return children;
}

export function GuestRoute({ children }) {
    const { user, access } = useContext(AuthContext);

    if (user && access) {
        const destination = user.must_change_password
            ? "/change-password"
            : user.is_staff || user.is_superuser
            ? "/dashboard"
            : user.profile_complete ? "/member" : "/complete-profile";
        return <Navigate to={destination} replace />;
    }

    return children;
}
