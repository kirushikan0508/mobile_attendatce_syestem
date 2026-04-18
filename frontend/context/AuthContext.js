import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initial load
  useEffect(() => {
    const loadStorageData = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('auth_token');
        const storedUser = await AsyncStorage.getItem('auth_user');

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error('Failed to load auth data', error);
      } finally {
        setLoading(false);
      }
    };

    loadStorageData();
  }, []);

  const login = async (role, email, password) => {
    try {
      const endpoint = role === 'student' ? '/auth/login/student' : '/auth/login/lecturer';
      const response = await api.post(endpoint, { email, password });
      
      const { token: newToken, user: userData } = response.data;
      
      // Inject role manually since standard backend returns role 
      // but let's make sure it's unified inside our user object
      const richUser = { ...userData, role: response.data.role };

      setUser(richUser);
      setToken(newToken);

      await AsyncStorage.setItem('auth_token', newToken);
      await AsyncStorage.setItem('auth_user', JSON.stringify(richUser));

      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Login failed. Please check your credentials.' 
      };
    }
  };

  const registerStudent = async (studentData) => {
    try {
      const response = await api.post('/auth/register/student', studentData);
      
      const { token: newToken, user: userData } = response.data;
      const richUser = { ...userData, role: 'student' };

      setUser(richUser);
      setToken(newToken);

      await AsyncStorage.setItem('auth_token', newToken);
      await AsyncStorage.setItem('auth_user', JSON.stringify(richUser));

      return { success: true, user: richUser };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Registration failed' 
      };
    }
  };

  const registerLecturer = async (lecturerData) => {
    try {
      const response = await api.post('/auth/register/lecturer', lecturerData);
      
      const { token: newToken, user: userData } = response.data;
      const richUser = { ...userData, role: 'lecturer' };

      setUser(richUser);
      setToken(newToken);

      await AsyncStorage.setItem('auth_token', newToken);
      await AsyncStorage.setItem('auth_user', JSON.stringify(richUser));

      return { success: true, user: richUser };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Registration failed' 
      };
    }
  };

  const updateUserProfile = async (updateData) => {
    try {
      const response = await api.put('/auth/profile', updateData);
      const { user: updatedUser } = response.data;
      
      // Update local state and storage while preserving the role
      const richUser = { ...updatedUser, role: user.role };
      setUser(richUser);
      await AsyncStorage.setItem('auth_user', JSON.stringify(richUser));

      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Failed to update profile' 
      };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('auth_user');
      setUser(null);
      setToken(null);
    } catch (error) {
      console.error('Failed to clear auth data', error);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      loading, 
      login, 
      logout, 
      registerStudent, 
      registerLecturer,
      updateUserProfile 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
