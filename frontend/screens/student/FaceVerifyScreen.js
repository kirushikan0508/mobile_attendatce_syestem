import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { attendanceAPI } from '../../services/api';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function FaceVerifyScreen({ route, navigation }) {
  const { sessionId } = route.params;
  const [permission, requestPermission] = useCameraPermissions();
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const cameraRef = useRef(null);

  const captureAndVerify = async () => {
    if (!cameraRef.current || processing) return;
    setProcessing(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.7,
        exif: false,
      });

      const { data } = await attendanceAPI.verifyFace({
        sessionId,
        faceImage: `data:image/jpeg;base64,${photo.base64}`,
      });

      if (data.attendance?.faceVerified) {
        setResult({ success: true, confidence: data.confidence });
        Alert.alert(
          '✅ Face Verified',
          `Confidence: ${(data.confidence * 100).toFixed(1)}%`,
          [{ text: 'Done', onPress: () => navigation.goBack() }],
        );
      } else {
        setResult({ success: false, message: 'Face not recognized' });
        Alert.alert('❌ Verification Failed', 'Please try again with better lighting.');
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Verification failed';
      setResult({ success: false, message: msg });
      Alert.alert('Error', msg);
    } finally {
      setProcessing(false);
    }
  };

  if (!permission?.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permText}>📷 Camera permission required for face verification</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Face Verification</Text>
        <Text style={styles.subtitle}>Position your face within the circle</Text>
      </View>

      <View style={styles.cameraWrap}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="front"
        />
        <View style={styles.overlay}>
          <View style={styles.faceCircle} />
        </View>
      </View>

      {result && (
        <View style={[styles.resultCard, result.success ? styles.resultSuccess : styles.resultError]}>
          <Text style={styles.resultText}>
            {result.success
              ? `✅ Verified — ${(result.confidence * 100).toFixed(1)}% confidence`
              : `❌ ${result.message}`}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.captureBtn, processing && styles.captureBtnDisabled]}
        onPress={captureAndVerify}
        disabled={processing}
        activeOpacity={0.8}
      >
        {processing ? (
          <ActivityIndicator color={COLORS.white} />
        ) : (
          <Text style={styles.captureBtnText}>📸 Capture & Verify</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 60 },
  center: {
    flex: 1, backgroundColor: COLORS.background,
    justifyContent: 'center', alignItems: 'center', padding: SPACING.lg,
  },
  header: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  back: { color: COLORS.primaryLight, fontSize: FONTS.sizes.lg, marginBottom: SPACING.sm },
  title: { fontSize: FONTS.sizes.xxl, fontWeight: '700', color: COLORS.white },
  subtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, marginTop: SPACING.xs },
  cameraWrap: {
    marginHorizontal: SPACING.lg, borderRadius: RADIUS.lg,
    overflow: 'hidden', height: 400, position: 'relative',
  },
  camera: { flex: 1 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center', alignItems: 'center',
  },
  faceCircle: {
    width: 240, height: 300, borderWidth: 3,
    borderColor: COLORS.accent, borderRadius: 120,
  },
  resultCard: {
    marginHorizontal: SPACING.lg, marginTop: SPACING.md,
    padding: SPACING.md, borderRadius: RADIUS.md,
  },
  resultSuccess: { backgroundColor: COLORS.success + '20', borderWidth: 1, borderColor: COLORS.success + '40' },
  resultError: { backgroundColor: COLORS.error + '20', borderWidth: 1, borderColor: COLORS.error + '40' },
  resultText: { color: COLORS.text, fontSize: FONTS.sizes.md, textAlign: 'center' },
  captureBtn: {
    marginHorizontal: SPACING.lg, marginTop: SPACING.lg,
    backgroundColor: COLORS.accent, borderRadius: RADIUS.sm,
    padding: SPACING.md, alignItems: 'center', ...SHADOWS.medium,
  },
  captureBtnDisabled: { opacity: 0.6 },
  captureBtnText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '700' },
  permText: { color: COLORS.textSecondary, fontSize: FONTS.sizes.lg, marginBottom: SPACING.md },
  permBtn: {
    backgroundColor: COLORS.primary, paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md, borderRadius: RADIUS.sm,
  },
  permBtnText: { color: COLORS.white, fontWeight: '700' },
});
