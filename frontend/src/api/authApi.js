import api from './axios';

export const registerUser = async (userData) => {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
};

export const loginUser = async (credentials) => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
};

export const refreshAccessToken = async (refreshToken) => {
    const response = await api.post('/api/auth/refresh', {
        refresh_token: refreshToken,
    });
    return response.data;
};

export const logoutUser = async (refreshToken) => {
    const response = await api.post('/api/auth/logout', {
        refresh_token: refreshToken,
    });
    return response.data;
};