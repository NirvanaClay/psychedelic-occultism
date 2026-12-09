import { createContext, useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

export const AuthContext = createContext(null);

const API_URL = 'http://localhost:3001/api/auth';

const INACTIVITY_LIMIT = 60 * 60 * 1000;
const ACTIVITY_KEY = 'lastActivity';

const isTokenExpired = (token) => {
  try {
    const { exp } = jwtDecode(token);

    return !exp || Date.now() >= exp * 1000;
  } catch {
    return true;
  }
};

const isSessionInactive = () => {
  const lastActivity = Number(
    localStorage.getItem(ACTIVITY_KEY)
  );

  return (
    !lastActivity ||
    Date.now() - lastActivity >= INACTIVITY_LIMIT
  );
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const isLoggedIn = !!user;

  const fetchUser = async (token) => {
    const response = await axios.get(
      `${API_URL}/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem(ACTIVITY_KEY);
    setUser(null);
  };

  const login = async (token) => {
    const authenticatedUser = await fetchUser(token);

    localStorage.setItem(
      ACTIVITY_KEY,
      String(Date.now())
    );

    localStorage.setItem('token', token);

    setUser(authenticatedUser);

    return authenticatedUser;
  };

  // Restore authentication when the application loads.
  useEffect(() => {
    let cancelled = false;

    const checkLogin = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setLoading(false);
        return;
      }

      // Check expiration and inactivity before restoring.
      if (
        isTokenExpired(token) ||
        isSessionInactive()
      ) {
        logout();
        setLoading(false);
        return;
      }

      try {
        const authenticatedUser = await fetchUser(token);

        if (
          !cancelled &&
          localStorage.getItem('token') === token
        ) {
          if (
            isTokenExpired(token) ||
            isSessionInactive()
          ) {
            logout();
          } else {
            setUser(authenticatedUser);
          }
        }
      } catch (err) {
        console.error('Error checking login:', err);

        if (
          !cancelled &&
          localStorage.getItem('token') === token
        ) {
          logout();
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    checkLogin();

    return () => {
      cancelled = true;
    };
  }, []);

  // Monitor JWT expiration and user inactivity.
  useEffect(() => {
    if (!user) return;

    const token = localStorage.getItem('token');

    if (!token) {
      setUser(null);
      return;
    }

    let timeout;

    const checkSession = () => {
      if (localStorage.getItem('token') !== token) {
        return false;
      }

      if (
        isTokenExpired(token) ||
        isSessionInactive()
      ) {
        logout();
        return false;
      }

      return true;
    };

    const scheduleSessionCheck = () => {
      clearTimeout(timeout);

      if (!checkSession()) return;

      const { exp } = jwtDecode(token);

      const lastActivity = Number(
        localStorage.getItem(ACTIVITY_KEY)
      );

      const inactivityRemaining =
        lastActivity + INACTIVITY_LIMIT - Date.now();

      const tokenRemaining =
        exp * 1000 - Date.now();

      timeout = setTimeout(
        scheduleSessionCheck,
        Math.max(
          0,
          Math.min(
            inactivityRemaining,
            tokenRemaining
          )
        )
      );
    };

    const handleActivity = () => {
      if (document.visibilityState !== 'visible') {
        return;
      }

      // Check the existing session BEFORE resetting
      // the activity timestamp.
      if (!checkSession()) return;

      const now = Date.now();

      const lastActivity = Number(
        localStorage.getItem(ACTIVITY_KEY)
      );

      // Avoid excessive localStorage writes.
      if (now - lastActivity >= 1000) {
        localStorage.setItem(
          ACTIVITY_KEY,
          String(now)
        );

        scheduleSessionCheck();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        scheduleSessionCheck();
      }
    };

    const handleStorageChange = (event) => {
      if (
        event.key === 'token' ||
        event.key === null
      ) {
        if (localStorage.getItem('token') !== token) {
          clearTimeout(timeout);
          setUser(null);
          return;
        }
      }

      if (event.key === ACTIVITY_KEY) {
        scheduleSessionCheck();
      }
    };

    const activityEvents = [
      'pointerdown',
      'keydown',
      'scroll',
      'touchstart',
    ];

    activityEvents.forEach((event) => {
      window.addEventListener(
        event,
        handleActivity,
        { passive: true, capture: true }
      );
    });

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    );

    window.addEventListener(
      'focus',
      scheduleSessionCheck
    );

    window.addEventListener(
      'storage',
      handleStorageChange
    );

    scheduleSessionCheck();

    return () => {
      clearTimeout(timeout);

      activityEvents.forEach((event) => {
        window.removeEventListener(
          event,
          handleActivity,
          true
        );
      });

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      );

      window.removeEventListener(
        'focus',
        scheduleSessionCheck
      );

      window.removeEventListener(
        'storage',
        handleStorageChange
      );
    };
  }, [user]);

  // Respond to authentication failures from Axios.
  useEffect(() => {
    const handleAuthLogout = () => {
      logout();
    };

    window.addEventListener(
      'auth:logout',
      handleAuthLogout
    );

    return () => {
      window.removeEventListener(
        'auth:logout',
        handleAuthLogout
      );
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        isLoggedIn,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};