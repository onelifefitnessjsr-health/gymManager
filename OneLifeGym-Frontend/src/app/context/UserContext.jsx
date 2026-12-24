import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { logout as logoutRequest } from '@/api/auth';
import apiClient from '@/api/client';
import { gymDay } from '@/utils/plans';
import { UserContext } from './useUser';
import { toast } from 'react-hot-toast';

// Only a change notification is persisted. The HTTP-only cookie identifies the account.
const marker = 'one-life-session';
function notifyTabs(signedIn) {
    try {
        localStorage.removeItem('user');
        if (signedIn) localStorage.setItem(marker, crypto.randomUUID());
        else localStorage.removeItem(marker);
    } catch { /* Storage may be disabled. Protected routes still check the API. */ }
}

function shouldRestore() {
    if (/^\/(admin|manager|user|dashboard)(\/|$)/.test(location.pathname)) return true;
    try { return Boolean(localStorage.getItem(marker) || localStorage.getItem('user')); }
    catch { return false; }
}

export const UserProvider = ({ children }) => {
    const client = useQueryClient();
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(shouldRestore);
    const [error, setError] = useState(false);
    const [day, setDay] = useState(gymDay);

    useEffect(() => {
        let timer;
        function checkDay() {
            clearTimeout(timer);
            setDay(gymDay());
            timer = setTimeout(checkDay, 86400000 - (Date.now() + 19800000) % 86400000 + 50);
        }
        checkDay();
        document.addEventListener('visibilitychange', checkDay);
        return () => {
            clearTimeout(timer);
            document.removeEventListener('visibilitychange', checkDay);
        };
    }, []);

    const logout = useCallback(() => {
        client.clear();
        setUser(null);
        notifyTabs(false);
    }, [client]);

    useEffect(() => {
        if (!isLoading) return;
        let disposed = false;
        client.fetchQuery({
            queryKey: ['session'],
            queryFn: async () => (await apiClient.get('/auth/is-authenticated', { timeout: 10000 })).data.user,
            retry: false, gcTime: 0,
        }).then(account => {
            if (disposed) return;
            setUser(account);
            try { localStorage.removeItem('user'); } catch { /* No persistent storage. */ }
        }).catch(err => {
            if (disposed) return;
            if (err.response?.status === 401) logout();
            else setError(true);
        }).finally(() => { if (!disposed) setIsLoading(false); });
        return () => { disposed = true; };
    }, [client, isLoading, logout]);

    useEffect(() => {
        const id = apiClient.interceptors.response.use(undefined, err => {
            if (user && err.response?.status === 401 &&
                /^\/(member|admin|finance|dashboard|plans|user)(\/|$)/.test(err.config?.url || '')) {
                logout();
            }
            return Promise.reject(err);
        });
        return () => apiClient.interceptors.response.eject(id);
    }, [user, logout]);

    useEffect(() => {
        function syncSession(event) {
            if (event.key === marker || event.key === null || event.persisted) {
                client.clear();
                window.location.reload();
            }
        }
        window.addEventListener('storage', syncSession);
        window.addEventListener('pageshow', syncSession);
        return () => {
            window.removeEventListener('storage', syncSession);
            window.removeEventListener('pageshow', syncSession);
        };
    }, [client]);

    function login(account) {
        if (!['admin', 'manager', 'user'].includes(account?.role) || !account.gym_id) {
            throw new Error('Invalid account.');
        }
        client.clear();
        setUser(account);
        notifyTabs(true);
    }

    async function logoutUser() {
        try {
            const result = await logoutRequest();
            if (!result?.success) throw new Error();
            logout();
            return true;
        } catch {
            toast.error('Could not confirm logout. Please try again before leaving this device.');
            return false;
        }
    }

    const scope = useMemo(() => user && ({
        account: user.id || user.userId, gym: user.gym_id, role: user.role, day,
    }), [user, day]);

    if (isLoading) return <div className="min-h-screen grid place-items-center" role="status">Checking session…</div>;
    if (error) return (
        <div className="min-h-screen grid place-content-center text-center gap-4" role="alert">
            Could not verify your session.
            <button onClick={() => { setError(false); setIsLoading(true); }} className="underline">Try again</button>
        </div>
    );

    return (
        <UserContext.Provider value={{ user, scope, login, logout, updateUser: setUser, error, logoutUser }}>
            {children}
        </UserContext.Provider>
    );
};
