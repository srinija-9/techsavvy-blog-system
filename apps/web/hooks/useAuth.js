'use client';

import { useEffect, useState } from 'react';

export default function useAuth() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        try {
            const flag = localStorage.getItem('ts_logged_in');
            setIsAuthenticated(flag === 'true');
        } catch (error) {
            setIsAuthenticated(false);
        } finally {
            setLoading(false);
        }
    }, []);

    const login = () => {
        localStorage.setItem('ts_logged_in', 'true');
        setIsAuthenticated(true);
    };

    const logout = () => {
        localStorage.removeItem('ts_logged_in');
        setIsAuthenticated(false);
    };

    return {
        isAuthenticated,
        loading,
        login,
        logout
    };
}
