import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

export const LOCAL_IP = '172.20.10.4'; // Make sure this is standard if debugging locally outside expo go
// Use 10.0.2.2 for Android Emulator, localhost for iOS simulator
const API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:5000/api' : `http://${LOCAL_IP}:5000/api`;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach token automatically
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle expired tokens universally
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // If token expired or invalid, we can trigger a hard logout here
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('auth_user');
      // Could emit an event or force reload if desired
    }
    return Promise.reject(error);
  }
);

export default api;

// Note: For large specific groupings, we now import `api` directly into components to hit:
// /attendance/mark
// /qr/generate
// /sessions/lecturer/:id
// /location/verify
