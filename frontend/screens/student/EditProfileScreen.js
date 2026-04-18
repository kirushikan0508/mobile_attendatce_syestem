import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  Alert, 
  Platform 
} from 'react-native';
import { CameraView } from 'expo-camera';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import axios from 'axios';
import { LOCAL_IP } from '../../services/api';

export default function EditProfileScreen({ navigation }) {
  const { user, updateUserProfile } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [department, setDepartment] = useState(user?.course || '');
  const [loading, setLoading] = useState(false);
  
  // Step 1: Info, Step 2: Camera
  const [step, setStep] = useState(1);
  const cameraRef = useRef(null);

  const handleUpdateInfo = async () => {
    if (!name || !department) {
      return showToast('Please fill all fields', 'error');
    }

    setLoading(true);
    const result = await updateUserProfile({ name, department });
    setLoading(false);

    if (result.success) {
      showToast('Profile updated successfully', 'success');
      navigation.goBack();
    } else {
      showToast(result.error || 'Update failed', 'error');
    }
  };

  const handleUpdateFace = async () => {
    if (!cameraRef.current) return;
    
    setLoading(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.5,
        base64: true,
      });

      console.log(`[EditProfile] Updating face for Student_ID: ${user?.id}`);

      const response = await axios.post(`http://${LOCAL_IP}:8000/register-face`, {
        student_id: user?.id,
        image: photo.base64
      });

      if (response.data.success) {
        showToast('Biometric data updated!', 'success');
        setStep(1);
      } else {
        throw new Error(response.data.message || 'Face registration failed');
      }
    } catch (error) {
      console.error(error);
      const msg = error.response?.data?.detail || error.message || 'Biometric update failed';
      Alert.alert('Update Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  if (step === 2) {
    return (
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Biometric Re-mapping</Text>
          <Text style={styles.subtitle}>Center your face for a fresh biometric signature</Text>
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
          onPress={handleUpdateFace}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.actionBtnText}>Capture & Save</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={{ marginTop: 20 }} onPress={() => setStep(1)} disabled={loading}>
            <Text style={{ color: COLORS.textSecondary, textAlign: 'center', fontWeight: '600' }}>Cancel</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 50 }}>
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Refine Profile</Text>
        <Text style={styles.subtitle}>Institutional Records Management</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>READ-ONLY IDENTIFIER</Text>
          <Text style={styles.infoValue}>{user?.student_id || 'N/A'}</Text>
          <View style={styles.divider} />
          <Text style={styles.infoLabel}>REGISTERED EMAIL</Text>
          <Text style={styles.infoValue}>{user?.email || 'N/A'}</Text>
        </View>

        <Text style={styles.label}>Full Name</Text>
        <TextInput 
          style={styles.input} 
          value={name} 
          onChangeText={setName} 
          placeholder="Your full name"
          placeholderTextColor={COLORS.textMuted}
        />

        <Text style={styles.label}>Department / Course</Text>
        <TextInput 
          style={styles.input} 
          value={department} 
          onChangeText={setDepartment} 
          placeholder="e.g. Applied Sciences"
          placeholderTextColor={COLORS.textMuted}
        />

        <View style={styles.biometricSection}>
          <Text style={styles.biometricLabel}>BIOMETRIC CONFIGURATION</Text>
          <TouchableOpacity 
            style={styles.biometricBtn} 
            onPress={() => setStep(2)}
          >
            <Text style={styles.biometricBtnText}>RE-REGISTER FACE DATA</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={[styles.actionBtn, {marginTop: SPACING.lg}]} 
          onPress={handleUpdateInfo}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.actionBtnText}>Save Changes</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.backBtn} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backBtnText}>Discard & Return</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, 
    backgroundColor: COLORS.background, 
    paddingHorizontal: SPACING.xl, 
    paddingTop: 60,
  },
  headerContainer: { 
    marginBottom: SPACING.xl 
  },
  title: { 
    fontSize: 28, 
    fontWeight: '800', 
    color: COLORS.text, 
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif' 
  },
  subtitle: { 
    fontSize: 14, 
    color: COLORS.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 4
  },
  form: { 
    gap: SPACING.md 
  },
  infoBox: {
    backgroundColor: '#f0f2f5',
    padding: 20,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 1,
    marginBottom: 4
  },
  infoValue: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '600',
    marginBottom: 12
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: 12
  },
  label: { 
    fontSize: 12, 
    color: COLORS.textSecondary, 
    fontWeight: '700', 
    marginBottom: -SPACING.xs 
  },
  input: { 
    backgroundColor: COLORS.surface, 
    borderRadius: RADIUS.md, 
    padding: SPACING.md, 
    color: COLORS.text, 
    borderWidth: 1, 
    borderColor: COLORS.border 
  },
  biometricSection: {
    marginTop: SPACING.md,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    borderRadius: RADIUS.md,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(119, 90, 25, 0.05)'
  },
  biometricLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.secondary,
    textAlign: 'center',
    marginBottom: 12
  },
  biometricBtn: {
    backgroundColor: COLORS.secondary,
    padding: 12,
    borderRadius: RADIUS.sm,
    alignItems: 'center'
  },
  biometricBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold'
  },
  actionBtn: { 
    backgroundColor: COLORS.primary, 
    padding: SPACING.md, 
    borderRadius: RADIUS.md, 
    alignItems: 'center', 
    ...SHADOWS.medium 
  },
  actionBtnText: { 
    color: COLORS.white, 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  backBtn: {
    alignItems: 'center',
    marginTop: SPACING.md
  },
  backBtnText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600'
  },
  cameraFrame: {
    flex: 1, 
    minHeight: 400, 
    borderRadius: RADIUS.lg, 
    overflow: 'hidden', 
    borderWidth: 2, 
    borderColor: COLORS.primary, 
    marginBottom: SPACING.xl,
  },
  overlayOval: {
    position: 'absolute', 
    top: '15%', 
    left: '15%', 
    right: '15%', 
    bottom: '25%',
    borderWidth: 4, 
    borderColor: 'rgba(255,255,255,0.7)', 
    borderRadius: 200, 
    borderStyle: 'dashed'
  }
});
