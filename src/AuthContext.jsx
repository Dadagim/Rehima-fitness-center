import { createContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "./api/client.js";

export const AuthContext = createContext(null);

function getStoredUser() {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return null;

    try {
        return JSON.parse(storedUser);
    } catch {
        localStorage.removeItem("user");
        return null;
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(getStoredUser);
    const [access, setAccess] = useState(() => localStorage.getItem("access"));
    const [refresh, setRefresh] = useState(() => localStorage.getItem("refresh"));
    const navigate = useNavigate();

    function persistAuth(nextUser, nextAccess, nextRefresh) {
        localStorage.setItem("user", JSON.stringify(nextUser));
        localStorage.setItem("access", nextAccess);
        localStorage.setItem("refresh", nextRefresh);
        setUser(nextUser);
        setAccess(nextAccess);
        setRefresh(nextRefresh);
    }

    function clearAuth() {
        localStorage.removeItem("user");
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        setUser(null);
        setAccess(null);
        setRefresh(null);
    }

    function updateUser(updates) {
        setUser((currentUser) => {
            const nextUser = { ...currentUser, ...updates };
            localStorage.setItem("user", JSON.stringify(nextUser));
            return nextUser;
        });
    }

    async function login(credentials) {
        const response = await api.post("/auth/token/", credentials);
        localStorage.setItem("access", response.data.access);
        localStorage.setItem("refresh", response.data.refresh);

        try {
            const userResponse = await api.get("/api/me");
            persistAuth(
                userResponse.data,
                response.data.access,
                response.data.refresh,
            );
            return userResponse.data;
        } catch (error) {
            clearAuth();
            throw error;
        }
    }

    async function socialLogin(provider, providerToken) {
        const response = await api.post("/api/auth/social/", {
            provider,
            provider_token: providerToken,
        });
        persistAuth(
            response.data.user,
            response.data.access,
            response.data.refresh,
        );
        return response.data;
    }

    async function register(credentials) {
        const response = await api.post("/api/auth/register/", credentials);
        persistAuth(
            response.data.user,
            response.data.access,
            response.data.refresh,
        );
        return response.data;
    }

    async function changePassword(credentials) {
        const response = await api.post("/api/auth/change-password/", credentials);
        updateUser(response.data);
        return response.data;
    }

    function logout() {
        clearAuth();
        navigate("/auth");
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                access,
                refresh,
                ready: true,
                login,
                register,
                socialLogin,
                changePassword,
                logout,
                updateUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
