import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator, Alert
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { LOCAL_IP } from '../services/api';
import axios from 'axios';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

export default function RegisterScreen({ navigation }) {
  const { registerStudent } = useAuth();
  const { showToast } = useToast();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);

  const [step, setStep] = useState(1); 
  const [loading, setLoading] = useState(false);

  // Form payload
  const [formData, setFormData] = useState({
    student_id: '', name: '', email: '', password: '', course: ''
  });

  const nextStep = async () => {
    if (!formData.student_id || !formData.name || !formData.email || !formData.password || !formData.course) {
      return showToast('Please fill out all fields', 'error');
    }
    
    if (!permission?.granted) {
      const { status } = await requestPermission();
      if (status !== 'granted') {
         return showToast('Camera is required for face registration.', 'error');
      }
    }

    setStep(2);
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        setLoading(true);
        const photo = await cameraRef.current.takePictureAsync({
          base64: true,
          quality: 0.5,
        });

        await submitRegistration(photo.base64);
        
      } catch (err) {
        showToast('Failed to capture face.', 'error');
        setLoading(false);
      }
    }
  };

  const submitRegistration = async (imgBase64) => {
    try {
      const result = await registerStudent(formData);
      
      // CRITICAL: Check if account creation succeeded before attempting face registration
      if (!result.success) {
        setLoading(false);
        setStep(1);
        return showToast(result.error || 'Registration failed', 'error');
      }

      const studentId = result.user?.id;
      if (!studentId) {
        setLoading(false);
        setStep(1);
        return showToast('Account created but no ID returned. Please contact support.', 'error');
      }

      console.log(`[FaceReg] Sending face to: http://${LOCAL_IP}:8000/register-face for Student_ID: ${studentId}`);

      const faceResult = await axios.post(`http://${LOCAL_IP}:8000/register-face`, {
        student_id: studentId,
        image: imgBase64
      });

      console.log(`[FaceReg] Face service response:`, faceResult.data);

      showToast('Registration complete!', 'success');
      // Navigation is handled automatically by AuthContext — user is already logged in
    } catch (error) {
      setLoading(false);
      const errorMsg = error.response?.data?.detail || error.message || 'Face scan failed.';
      
      Alert.alert(
        'Partial Registration',
        `Your account was created, but biometric registration failed: ${errorMsg}\n\nPlease try logging in and updating your profile, or re-register.`,
        [{ text: 'Acknowledged' }] // User is already logged in via AuthContext
      );
    }
  };

  if (step === 2) {
    return (
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Biometric Setup</Text>
          <Text style={styles.subtitle}>Position your face inside the dashed oval outline</Text>
        </View>

        <View style={styles.cameraFrame}>
           <CameraView 
              ref={cameraRef}
              style={StyleSheet.absoluteFillObject} 
              facing="front"
            />
            <View style={styles.overlayOval} />
        </View>

        <TouchableOpacity 
          style={styles.actionBtn}
          onPress={takePicture}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.actionBtnText}>Capture & Complete</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={{ marginTop: 20 }} onPress={() => setStep(1)} disabled={loading}>
            <Text style={{ color: COLORS.textSecondary, textAlign: 'center', fontWeight: '600' }}>Cancel & Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 50 }}>
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Student Registration</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Student ID</Text>
        <TextInput style={styles.input} placeholder="e.g. S12345" 
          placeholderTextColor={COLORS.textMuted} value={formData.student_id} onChangeText={t => setFormData({...formData, student_id: t})} />
        
        <Text style={styles.label}>Full Name</Text>
        <TextInput style={styles.input} placeholder="John Doe" 
          placeholderTextColor={COLORS.textMuted} value={formData.name} onChangeText={t => setFormData({...formData, name: t})} />
        
        <Text style={styles.label}>Email</Text>
        <TextInput style={styles.input} placeholder="student@university.edu" keyboardType="email-address" autoCapitalize="none"
          placeholderTextColor={COLORS.textMuted} value={formData.email} onChangeText={t => setFormData({...formData, email: t})} />
        
        <Text style={styles.label}>Password</Text>
        <TextInput style={styles.input} placeholder="••••••••" secureTextEntry
          placeholderTextColor={COLORS.textMuted} value={formData.password} onChangeText={t => setFormData({...formData, password: t})} />
        
        <Text style={styles.label}>Course Anchor</Text>
        <TextInput style={styles.input} placeholder="e.g. CS101" 
          placeholderTextColor={COLORS.textMuted} value={formData.course} onChangeText={t => setFormData({...formData, course: t})} />

        <TouchableOpacity style={[styles.actionBtn, {marginTop: SPACING.md}]} onPress={nextStep}>
          <Text style={styles.actionBtnText}>Next Step: Face Scan</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.registerLink} onPress={() => navigation.goBack()}>
          <Text style={styles.registerText}>Already configured? <Text style={styles.registerTextHighlight}>Sign In</Text></Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: COLORS.background, paddingHorizontal: SPACING.xl, paddingTop: 60,
  },
  headerContainer: { marginBottom: SPACING.xl },
  title: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.xs },
  subtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
  form: { gap: SPACING.md },
  label: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600', marginBottom: -SPACING.xs },
  input: { backgroundColor: COLORS.surface, borderRadius: RADIUS.md, padding: SPACING.md, color: COLORS.text, borderWidth: 1, borderColor: COLORS.border },
  actionBtn: { backgroundColor: COLORS.primary, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center', ...SHADOWS.medium },
  actionBtnText: { color: COLORS.white, fontSize: FONTS.sizes.md, fontWeight: 'bold' },
  registerLink: { alignItems: 'center', marginTop: SPACING.md },
  registerText: { color: COLORS.textSecondary, fontSize: FONTS.sizes.md },
  registerTextHighlight: { color: COLORS.primary, fontWeight: 'bold' },
  cameraFrame: {
    flex: 1, minHeight: 400, borderRadius: RADIUS.lg, overflow: 'hidden', borderWidth: 2, borderColor: COLORS.primary, marginBottom: SPACING.xl,
  },
  overlayOval: {
    position: 'absolute', top: '15%', left: '15%', right: '15%', bottom: '25%',
    borderWidth: 4, borderColor: 'rgba(255,255,255,0.7)', borderRadius: 200, borderStyle: 'dashed'
  }
});
