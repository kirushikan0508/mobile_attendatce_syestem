import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useToast } from '../../context/ToastContext';
import { COLORS, FONTS, RADIUS } from '../../constants/theme';

export default function QRScannerScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const { showToast } = useToast();
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    (async () => {
      if (!permission?.granted) {
        await requestPermission();
      }
    })();
  }, []);

  const handleBarcodeScanned = ({ data }) => {
    if (scanned) return;
    setScanned(true);

    try {
      const payload = JSON.parse(data);

      if (!payload.session_id || !payload.token) {
        throw new Error('Invalid QR Format');
      }

      if (payload.expires && new Date() > new Date(payload.expires)) {
         showToast('This QR code is already expired.', 'error');
         setTimeout(() => setScanned(false), 2000);
         return;
      }

      navigation.replace('AttendanceConfirm', { 
        session_id: payload.session_id, 
        qr_token: payload.token,
        course_id: payload.course_id 
      });

    } catch (err) {
      showToast('This QR code does not belong to Attendify.', 'error');
      setTimeout(() => setScanned(false), 2000);
    }
  };

  if (!permission) return <View style={styles.container} />;
  
  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>Camera access required to check-in.</Text>
        <TouchableOpacity style={styles.btn} onPress={requestPermission}>
          <Text style={styles.btnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
      />
      
      <View style={styles.overlay}>
        <Text style={styles.instruction}>Align the QR code within the frame</Text>
        <View style={styles.scanFrame} />
        <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Cancel Scanning</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  permissionContainer: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', padding: 20 },
  permissionText: { color: COLORS.text, textAlign: 'center', marginBottom: 20, fontSize: FONTS.sizes.md },
  btn: { backgroundColor: COLORS.primary, padding: 15, borderRadius: RADIUS.md, alignItems: 'center' },
  btnText: { color: COLORS.white, fontWeight: 'bold' },
  overlay: {
    ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center', justifyContent: 'center',
  },
  instruction: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: 'bold', marginBottom: 40 },
  scanFrame: { width: 250, height: 250, borderWidth: 3, borderColor: COLORS.primary, backgroundColor: 'transparent', borderRadius: RADIUS.md },
  cancelBtn: { marginTop: 60, padding: 15, backgroundColor: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: 30 },
  cancelText: { color: COLORS.text, fontWeight: 'bold' }
});
