import { useState, useCallback, useEffect } from 'react';
import { authService } from '../services/api';

export interface User {
  id: string;
  username: string;
  email: string;
  status?: string;
  profilePicture?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

export const useAuth = () => {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: localStorage.getItem('token'),
    isLoading: false,
    error: null,
  });

  useEffect(() => {
    if (state.token) {
      getCurrentUser();
    }
  }, []);

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      try {
        const response = await authService.register(username, email, password);
        const { token, user } = response.data;

        localStorage.setItem('token', token);
        setState((prev) => ({
          ...prev,
          user,
          token,
          isLoading: false,
        }));

        return { success: true, user };
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || 'Registration failed';
        setState((prev) => ({
          ...prev,
          error: errorMessage,
          isLoading: false,
        }));
        return { success: false, error: errorMessage };
      }
    },
    []
  );

  const login = useCallback(async (email: string, password: string) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      const response = await authService.login(email, password);
      const { token, user } = response.data;

      localStorage.setItem('token', token);
      setState((prev) => ({
        ...prev,
        user,
        token,
        isLoading: false,
      }));

      return { success: true, user };
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Login failed';
      setState((prev) => ({
        ...prev,
        error: errorMessage,
        isLoading: false,
      }));
      return { success: false, error: errorMessage };
    }
  }, []);

  const getCurrentUser = useCallback(async () => {
    try {
      const response = await authService.getCurrentUser();
      setState((prev) => ({
        ...prev,
        user: response.data.user,
      }));
      return response.data.user;
    } catch (error) {
      logout();
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setState({
      user: null,
      token: null,
      isLoading: false,
      error: null,
    });
  }, []);

  return {
    ...state,
    register,
    login,
    logout,
    getCurrentUser,
  };
};
