import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getCurrentUser, loginUser, registerUser } from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');

  useEffect(() => {
    const loadUser = async () => {
      try {
        if (!token) {
          setUser(null);
          return;
        }

        const response = await getCurrentUser();
        // Assuming response structure: { status: 'success', data: { ...userFields } }
        setUser(response.data);
      } catch (error) {
        localStorage.removeItem('token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  const login = async (formData) => {
    const response = await loginUser(formData);

    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }

    setUser(response.data);
    return response;
  };

  const register = async (formData) => {
    const response = await registerUser(formData);

    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }

    setUser(response.data);
    return response;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      token,
      login,
      register,
      logout,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'ADMIN',
    }),
    [user, loading, token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
