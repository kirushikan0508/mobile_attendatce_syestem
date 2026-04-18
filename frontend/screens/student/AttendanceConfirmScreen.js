import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import { CameraView } from 'expo-camera';
import * as Location from 'expo-location';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { COLORS, FONTS, RADIUS, SHADOWS } from '../../constants/theme';

export default function AttendanceConfirmScreen({ route, navigation }) {
  const { session_id, qr_token, course_id } = route.params;
  const { showToast } = useToast();
  const cameraRef = useRef(null);
  
  const [step, setStep] = useState(1); // 1 = Taking Photo, 2 = Verifying
  const [statusText, setStatusText] = useState('Position your face clearly...');

  useEffect(() => {
    const timer = setTimeout(() => {
      captureAndSubmit();
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const captureAndSubmit = async () => {
    if (!cameraRef.current) return;
    
    setStep(2);
    try {
      setStatusText('Capturing biometric snapshot...');
      const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });
      
      setStatusText('Acquiring secure GPS token...');
      let { status: locStatus } = await Location.requestForegroundPermissionsAsync();
      if (locStatus !== 'granted') {
        throw new Error('Location permission is strictly required to mark attendance.');
      }

      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });

      setStatusText('Authenticating payloads...');
      const response = await api.post('/attendance/mark', {
        session_id,
        qr_token,
        face_image: photo.base64,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });

      if (response.data.success) {
        showToast('Attendance logged successfully!', 'success');
        navigation.replace('VerifiedSuccess', {
          attendance: response.data.attendance,
          course_name: course_id, // Map the course_id to name (or actual name if available)
          location_name: 'Lecture Hall 04 - Faculty of Geomatics' // Default as per design
        });
      } else {
        throw new Error('Verification failed unexpectedly');
      }
      
    } catch (error) {
      const msg = error.response?.data?.error || error.message;
      // We use Alert here intentionally because it formally blocks the user to read the reason before they are kicked out
      Alert.alert('Verification Failed', msg, [
        { text: 'Okay', onPress: () => navigation.replace('MainTabs') }
      ]);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Secure Check-In</Text>
        <Text style={styles.subtitle}>{course_id}</Text>
        
        <View style={styles.cameraBox}>
          <CameraView 
            ref={cameraRef}
            style={StyleSheet.absoluteFillObject} 
            facing="front"
          />
          {step === 1 && <View style={styles.overlayOval} />}
          {step === 2 && (
             <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color={COLORS.primary} />
             </View>
          )}
        </View>

        <Text style={styles.status}>{statusText}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: 30, alignItems: 'center',
    width: '90%', ...SHADOWS.medium
  },
  title: { color: COLORS.text, fontSize: FONTS.sizes.xl, fontWeight: '800' },
  subtitle: { color: COLORS.primary, fontSize: FONTS.sizes.md, fontWeight: 'bold', marginBottom: 20 },
  cameraBox: {
    width: 250, height: 350, borderRadius: RADIUS.md, overflow: 'hidden', borderWidth: 2, borderColor: COLORS.border
  },
  overlayOval: {
    position: 'absolute', top: '15%', left: '15%', right: '15%', bottom: '25%',
    borderWidth: 4, borderColor: COLORS.primary, borderRadius: 200, borderStyle: 'dashed'
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.8)',
    justifyContent: 'center', alignItems: 'center'
  },
  status: { color: COLORS.textSecondary, fontSize: FONTS.sizes.sm, marginTop: 20, textAlign: 'center', fontWeight: '500' }
});
