'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios'

const DEFAULT_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export default function useApi(initialBaseUrl = DEFAULT_BASE_URL) {
    const [baseUrl, setBaseUrl] = useState(initialBaseUrl);
    const [authToken, setAuthTokenState] = useState(null);

    useEffect(() => {
        try {
            const stored = typeof window !== 'undefined' ? window.localStorage.getItem('authToken') : null;
            if (stored) setAuthTokenState(stored);
        } catch (_) { }
    }, []);

    const setAuthToken = useCallback((token) => {
        setAuthTokenState(token || null);
        try {
            if (typeof window !== 'undefined') {
                if (token) window.localStorage.setItem('authToken', token);
                else window.localStorage.removeItem('authToken');
            }
        } catch (_) { }
    }, []);

    const clearAuthToken = useCallback(() => setAuthToken(null), [setAuthToken]);

    const buildUrl = useCallback(
        (path, params) => {
            const url = new URL(String(path).startsWith('http') ? path : `${baseUrl.replace(/\/$/, '')}/${String(path).replace(/^\//, '')}`,
                typeof window !== 'undefined' ? window.location.origin : 'http://localhost'
            );
            if (params && typeof params === 'object') {
                Object.entries(params).forEach(([key, value]) => {
                    if (value === undefined || value === null) return;
                    if (Array.isArray(value)) {
                        value.forEach((v) => url.searchParams.append(key, String(v)));
                    } else {
                        url.searchParams.set(key, String(value));
                    }
                });
            }
            return url.toString();
        },
        [baseUrl]
    );

    const commonHeaders = useMemo(() => {
        const headers = { 'Accept': 'application/json' };
        if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
        return headers;
    }, [authToken]);

    const handleResponse = useCallback((response) => {
        // Normalize axios response to our expected shape
        const status = response?.status ?? 0;
        const statusText = response?.statusText || '';
        const data = response?.data;
        const ok = status >= 200 && status < 300;
        if (!ok) {
            const message = (data && (data.message || data.error)) || statusText || 'Request failed';
            const err = new Error(message);
            err.status = status;
            err.payload = data;
            throw err;
        }
        return data;
    }, []);

    const request = useCallback(
        async (method, path, { params, body, headers, signal } = {}) => {
            const url = buildUrl(path, params);
            const config = {
                method,
                headers: { ...commonHeaders, ...(headers || {}) },
                signal,
                validateStatus: () => true,
            };
            if (body !== undefined && body !== null) {
                config.data = body;
            }
            const res = await axios(url, config);
            return handleResponse(res);
        },
        [buildUrl, commonHeaders, handleResponse]
    );

    const get = useCallback((path, options) => request('GET', path, options), [request]);
    const post = useCallback((path, body, options = {}) => request('POST', path, { ...options, body }), [request]);
    const put = useCallback((path, body, options = {}) => request('PUT', path, { ...options, body }), [request]);
    const patch = useCallback((path, body, options = {}) => request('PATCH', path, { ...options, body }), [request]);
    const del = useCallback((path, options) => request('DELETE', path, options), [request]);

    return {
        // HTTP helpers
        get,
        post,
        put,
        patch,
        del,

        // Config
        baseUrl,
        setBaseUrl,

        // Auth
        authToken,
        setAuthToken,
        clearAuthToken,

        // Low-level
        request,
    };
}


