import axios from "axios";

export const api = axios.create({ baseURL: '/api', withCredentials: true });
let refreshing: Promise<unknown> | null = null;

api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config;
        if (error.response?.status !== 401 || original._retry || original.url === '/auth/refresh') {
            return Promise.reject(error);
        }
        original._retry = true;
        refreshing ??= api.post('/auth/refresh').finally(() => { refreshing = null; });
        try {
            await refreshing;
            return api(original);
        } catch {
            return Promise.reject(error);
        }
    },
);