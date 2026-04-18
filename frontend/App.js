import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Screens
import SplashScreen from './screens/SplashScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import LecturerRegisterScreen from './screens/LecturerRegisterScreen';

// Student Screens
import StudentHomeScreen from './screens/student/StudentHomeScreen';
import StudentHistoryScreen from './screens/student/StudentHistoryScreen';
import QRScannerScreen from './screens/student/QRScannerScreen';
import AttendanceConfirmScreen from './screens/student/AttendanceConfirmScreen';

// Lecturer Screens
import LecturerHomeScreen from './screens/teacher/LecturerHomeScreen';
import GenerateQRScreen from './screens/teacher/GenerateQRScreen';
import AttendanceListScreen from './screens/teacher/AttendanceListScreen';
import ReportScreen from './screens/teacher/ReportScreen';
import ProfileScreen from './screens/student/ProfileScreen';
import SettingsScreen from './screens/student/SettingsScreen';
import VerifiedSuccessScreen from './screens/student/VerifiedSuccessScreen';
import EditProfileScreen from './screens/student/EditProfileScreen';

import { COLORS, FONTS } from './constants/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ── Student Tabs ──
function StudentTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: { height: 60, paddingBottom: 10, paddingTop: 10, backgroundColor: COLORS.white },
        tabBarLabelStyle: { fontSize: 12, fontWeight: 'bold' }
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={StudentHomeScreen} 
        options={{ tabBarIcon: () => <Text style={{fontSize: 20}}>🏠</Text> }} 
      />
      
      <Tab.Screen // The scan button is heavily emphasized
        name="Scan" 
        component={QRScannerScreen} 
        options={{ 
           tabBarIcon: () => <Text style={{fontSize: 20}}>📸</Text>,
           tabBarStyle: { display: 'none' } // Hide tabs while camera is active
        }} 
      />

      <Tab.Screen 
        name="History" 
        component={StudentHistoryScreen} 
        options={{ tabBarIcon: () => <Text style={{fontSize: 20}}>🕒</Text> }} 
      />

      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ tabBarIcon: ({focused}) => <Text style={{fontSize: 20, opacity: focused ? 1 : 0.5}}>👤</Text> }} 
      />
    </Tab.Navigator>
  );
}

// ── Lecturer Tabs ──
function LecturerTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: { height: 60, paddingBottom: 10, paddingTop: 10, backgroundColor: COLORS.white },
        tabBarLabelStyle: { fontSize: 12, fontWeight: 'bold' }
      }}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={LecturerHomeScreen} 
        options={{ tabBarIcon: () => <Text style={{fontSize: 20}}>📊</Text> }} 
      />
      <Tab.Screen 
        name="Launch QR" 
        component={GenerateQRScreen} 
        options={{ tabBarIcon: () => <Text style={{fontSize: 20}}>➕</Text> }} 
      />
      <Tab.Screen 
        name="Reports" 
        component={ReportScreen} 
        options={{ tabBarIcon: () => <Text style={{fontSize: 20}}>📈</Text> }} 
      />
    </Tab.Navigator>
  );
}

// ── Main App Navigation ──
function Navigation() {
  const { user, loading } = useAuth();

  if (loading) return <SplashScreen />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.background } }}>
        {user == null ? (
          // Unauthenticated
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="LecturerRegister" component={LecturerRegisterScreen} />
          </>
        ) : user.role === 'student' ? (
          // Authenticated Student
          <>
            <Stack.Screen name="MainTabs" component={StudentTabNavigator} />
            <Stack.Screen 
              name="AttendanceConfirm" 
              component={AttendanceConfirmScreen} 
              options={{ presentation: 'transparentModal' }}
            />
            <Stack.Screen name="SettingsScreen" component={SettingsScreen} />
            <Stack.Screen name="VerifiedSuccess" component={VerifiedSuccessScreen} options={{ headerShown: false }} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit Profile' }} />
          </>
        ) : (
          // Authenticated Lecturer
          <>
            <Stack.Screen name="MainTabs" component={LecturerTabNavigator} />
            <Stack.Screen 
               name="AttendanceList" 
               component={AttendanceListScreen}
               // Drill down from Dashboard tab keeps it inside Stack on top of Tab
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Navigation />
      </AuthProvider>
    </ToastProvider>
  );
}
