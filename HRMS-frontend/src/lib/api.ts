import axios from 'axios';
import { LocalStorage } from './localStorage';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add token to headers
api.interceptors.request.use(
    (config) => {
        const token = LocalStorage.getAuthToken();
        console.log('[API] Request:', config.url);
        console.log('[API] Token from storage:', token ? 'Found' : 'Missing');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
            console.log('[API] Set Authorization header');
        } else {
            console.warn('[API] No token found in localStorage');
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Clear local storage and redirect to login if token is invalid/expired
            LocalStorage.removeAuthToken();
            LocalStorage.removeUser();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
