
import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, logoutUser } from '../api/authApi';
import {
    getAccessToken,
    setAccessToken,
    removeAccessToken,
} from '../utils/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : null;
    });

    const [isAuthenticated, setIsAuthenticated] = useState(
        () => Boolean(getAccessToken())
    );

    const [loading, setLoading] = useState(false);

    const login = async (credentials) => {
        console.log('Login function called');
        setLoading(true);

        try {
            // loginUser already returns Axios response.data
            const response = await loginUser(credentials);

            // Extract the actual authentication payload
            const authData = response?.data;
            console.log('Authentication data:', authData);

            if (!authData?.access_token) {
                console.error('Unexpected login response:', response);
                throw new Error('Invalid authentication response from server.');
            }

            // Save authentication tokens
            setAccessToken(authData.access_token);

            localStorage.setItem(
                'refresh_token',
                authData.refresh_token
            );

            localStorage.setItem(
                'user',
                JSON.stringify(authData.user)
            );
            console.log('Logged-in user:', authData.user);
            // Update authentication state
            setUser(authData.user);
            setIsAuthenticated(true);

            return authData;

        } finally {
            setLoading(false);
        }
    };

    const logout = async () => {
        const refreshToken = localStorage.getItem('refresh_token');

        try {
            if (refreshToken) {
                await logoutUser(refreshToken);
            }
        } finally {
            removeAccessToken();
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');

            setUser(null);
            setIsAuthenticated(false);
        }
    };
    const [sessionExpired, setSessionExpired] = useState(false);
    useEffect(() => {
        const handleSessionExpired = () => {
            removeAccessToken();
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');

            setUser(null);
            setIsAuthenticated(false);
            setSessionExpired(true);
        };

        window.addEventListener('session-expired', handleSessionExpired);

        return () => {
            window.removeEventListener(
                'session-expired',
                handleSessionExpired
            );
        };
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                loading,
                sessionExpired,
                setSessionExpired,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};
