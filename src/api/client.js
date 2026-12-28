import axios from 'axios';

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'https://rehima-fitness-center-v2.onrender.com/',
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access');
    const url = config.url || '';
    const isAuthEndpoint = url.includes('/auth/token/')
        || url.includes('/auth/register/')
        || url.includes('/auth/social/')
        || url.includes('/auth/refresh/');

    if (token && !isAuthEndpoint) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;
        const url = original?.url || '';
        const isAuthEndpoint = url.includes('/auth/token/')
            || url.includes('/auth/register/')
            || url.includes('/auth/social/')
            || url.includes('/auth/refresh/');

        if (
            error.response?.status === 401
            && original
            && !original._retry
            && !isAuthEndpoint
        ) {
            original._retry = true;
            try {
                const refresh = localStorage.getItem('refresh');
                if (!refresh) throw new Error('No refresh token');
                const res = await api.post('/auth/refresh/', { refresh });
                localStorage.setItem('access', res.data.access);
                original.headers = original.headers || {};
                original.headers.Authorization = `Bearer ${res.data.access}`;
                return api(original);
            } catch (refreshError) {
                localStorage.removeItem('access');
                localStorage.removeItem('refresh');
                localStorage.removeItem('user');
                window.location.assign('/auth');
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);