import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import * as Location from 'expo-location';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function GenerateQRScreen() {
  const { showToast } = useToast();
  const [courseId, setCourseId] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Session State
  const [qrCodeDataUri, setQrCodeDataUri] = useState(null);
  const [sessionInfo, setSessionInfo] = useState(null);

  const handleGenerate = async () => {
    if (!courseId) return showToast('Please enter a course anchor', 'error');

    setLoading(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
         showToast('Location permission needed to anchor the lecture hall.', 'error');
         setLoading(false);
         return;
      }

      showToast('Anchoring GPS...', 'success');
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });

      const response = await api.post('/qr/generate', {
        course_id: courseId.toUpperCase(),
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      });

      setQrCodeDataUri(response.data.qr_code);
      setSessionInfo(response.data.session);
      showToast('Live session generated!', 'success');

    } catch (error) {
      showToast(error.response?.data?.error || 'Failed to generate QR', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (sessionInfo) {
       try {
         await api.post(`/sessions/${sessionInfo.session_id}/end`);
         showToast('Session auditing complete.', 'success');
       } catch (err) {
         console.log(err);
       }
    }
    setQrCodeDataUri(null);
    setSessionInfo(null);
    setCourseId('');
  };

  if (qrCodeDataUri && sessionInfo) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <View style={styles.activeCard}>
           <Text style={styles.activeTitle}>Broadcasting: {sessionInfo.course_id}</Text>
           <Text style={styles.activeSub}>Require your students to scan this QR.</Text>
           <Text style={styles.warning}>Closes at {new Date(sessionInfo.expiry_time).toLocaleTimeString()}</Text>
           
           <View style={styles.qrShadowBox}>
             <Image source={{ uri: qrCodeDataUri }} style={styles.qrImage} />
           </View>

           <TouchableOpacity style={styles.endBtn} onPress={handleReset}>
             <Text style={styles.endBtnText}>Close Tracker</Text>
           </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
         <Text style={styles.title}>Generate Session</Text>
         <Text style={styles.subtitle}>Create a GPS-tethered tracking portal</Text>
      </View>
      
      <View style={styles.form}>
        <Text style={styles.label}>Course Identifier</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. CS-101"
          placeholderTextColor={COLORS.textMuted}
          value={courseId}
          onChangeText={setCourseId}
          autoCapitalize="characters"
        />

        <TouchableOpacity style={styles.generateBtn} onPress={handleGenerate} disabled={loading}>
          {loading ? <ActivityIndicator color={COLORS.white}/> : <Text style={styles.generateBtnText}>Launch Portal</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  header: { paddingHorizontal: SPACING.xl, paddingTop: 60, paddingBottom: SPACING.lg, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  subtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
  
  form: { padding: SPACING.xl, marginTop: SPACING.lg },
  label: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600', marginBottom: SPACING.xs },
  input: {
    backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.md,
    color: COLORS.text, fontSize: FONTS.sizes.lg, borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.xl, ...SHADOWS.small
  },
  generateBtn: { backgroundColor: COLORS.primary, padding: SPACING.lg, borderRadius: RADIUS.md, alignItems: 'center', ...SHADOWS.medium },
  generateBtnText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: 'bold' },
  
  activeCard: { backgroundColor: COLORS.white, width: '90%', borderRadius: RADIUS.lg, padding: SPACING.xl, alignItems: 'center', ...SHADOWS.medium, borderWidth: 1, borderColor: COLORS.border },
  activeTitle: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  activeSub: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, marginBottom: SPACING.sm, textAlign: 'center' },
  warning: { color: COLORS.error, fontWeight: 'bold', fontSize: FONTS.sizes.sm, marginBottom: SPACING.xl },
  
  qrShadowBox: { padding: 4, backgroundColor: COLORS.white, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.xl },
  qrImage: { width: 280, height: 280 },
  
  endBtn: { width: '100%', padding: SPACING.md, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, alignItems: 'center' },
  endBtnText: { color: COLORS.textSecondary, fontWeight: 'bold', fontSize: FONTS.sizes.md }
});
