import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tainysells_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('tainysells_token')));

  useEffect(() => {
    const token = localStorage.getItem('tainysells_token');
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get('/api/auth/me')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('tainysells_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        localStorage.removeItem('tainysells_token');
        localStorage.removeItem('tainysells_user');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    localStorage.setItem('tainysells_token', data.token);
    localStorage.setItem('tainysells_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password, favoriteColor, favoriteAnimal, dpdpConsent) => {
    const { data } = await api.post('/api/auth/register', {
      name,
      email,
      password,
      favoriteColor,
      favoriteAnimal,
      dpdpConsent,
    });
    localStorage.setItem('tainysells_token', data.token);
    localStorage.setItem('tainysells_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('tainysells_token');
    localStorage.removeItem('tainysells_user');
    setUser(null);
  };

  const deleteAccount = async () => {
    await api.delete('/api/auth/me');
    logout();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
