import React, { createContext, useState, useEffect, useContext } from 'react';
import { getUser, checkAuthStatus } from '../api/api';

// Create the context
export const AuthContext = createContext();

// Create a custom hook for using the AuthContext
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Function to handle login
  const login = async (credentials) => {
    try {
      setLoading(true);
      const userData = await getUser(credentials);
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('user', JSON.stringify(userData));
      return userData;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Function to handle logout
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('user');
  };

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        setLoading(true);
        const storedUser = JSON.parse(localStorage.getItem('user'));
        
        if (storedUser) {
          // Verify token is still valid
          const isValid = await checkAuthStatus(storedUser);
          if (isValid) {
            setUser(storedUser);
            setIsAuthenticated(true);
          } else {
            // Token invalid, log out
            logout();
          }
        }
      } catch (err) {
        console.error('Auth check failed:', err);
        logout();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Create the context value object
  const contextValue = {
    user,
    loading,
    error,
    isAuthenticated,
    login,
    logout,
    setUser
  };

  // Provide the context to children components
  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;