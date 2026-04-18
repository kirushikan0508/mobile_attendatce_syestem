import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Image, ActivityIndicator, ScrollView, Platform, Dimensions, Alert } from 'react-native';
import * as Location from 'expo-location';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { COLORS as THEME_COLORS } from '../../constants/theme';

const { width } = Dimensions.get('window');

const COLORS = {
  ...THEME_COLORS,
  surface: '#f9f9f9',
  onSurface: '#1a1c1c',
  primary: '#00113a',
  onPrimary: '#ffffff',
  primaryContainer: '#002366',
  secondary: '#775a19',
  surfaceContainerLow: '#f3f3f3',
  surfaceContainerHigh: '#e8e8e8',
  outline: '#757682',
  outlineVariant: '#c5c6d2',
  onSurfaceVariant: '#444650',
  error: '#ba1a1a',
  slate500: '#64748b',
};

export default function GenerateQRScreen() {
  const { showToast } = useToast();
  
  // Form State
  const [courseId, setCourseId] = useState('');
  const [locationName, setLocationName] = useState('Main Lecture Hall 01'); // Optional mock input
  const [duration, setDuration] = useState('60'); // Minutes
  
  const [loading, setLoading] = useState(false);
  
  // Session State
  const [qrCodeDataUri, setQrCodeDataUri] = useState(null);
  const [sessionInfo, setSessionInfo] = useState(null);
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    let interval;
    if (sessionInfo && sessionInfo.expiry_time) {
       interval = setInterval(() => {
         const now = new Date().getTime();
         const expiry = new Date(sessionInfo.expiry_time).getTime();
         const diff = expiry - now;
         
         if (diff <= 0) {
            setTimeLeft('00:00');
            clearInterval(interval);
         } else {
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);
            setTimeLeft(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
         }
       }, 1000);
    }
    return () => clearInterval(interval);
  }, [sessionInfo]);

  const handleGenerate = async () => {
    if (!courseId) return showToast('Please enter a Subject / Course', 'error');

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
    setTimeLeft(null);
  };
  
  const renderFallback = (feature) => {
    Alert.alert('Device Feature', `The ${feature} functionality relies on native OS sharing capabilities which is currently under development.`);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={styles.menuIconContainer}>
           <Text style={styles.menuIcon}>☰</Text>
        </View>
        <Text style={styles.brandTitle}>Attendance Portal</Text>
      </View>
      <View style={styles.headerRight}>
        <View style={styles.avatarContainer}>
          <Image 
            source={{uri: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}} 
            style={styles.avatar} 
          />
        </View>
      </View>
    </View>
  );

  // QR Active Visual
  if (qrCodeDataUri && sessionInfo) {
     const percentageLeft = timeLeft && sessionInfo ? 
        (new Date(sessionInfo.expiry_time).getTime() - new Date().getTime()) / (5 * 60 * 1000) * 100 : 100;

     return (
        <View style={styles.container}>
          {renderHeader()}
          <ScrollView contentContainerStyle={styles.scrollContentActive} showsVerticalScrollIndicator={false}>
             
            <View style={styles.activeWrapper}>
               <View style={styles.qrGlassBox}>
                 <View style={styles.qrBgDecoration1} />
                 <View style={styles.qrBgDecoration2} />
                 
                 <View style={styles.qrInnerWhite}>
                    <View style={styles.qrImageWrap}>
                       <Image source={{ uri: qrCodeDataUri }} style={styles.qrImage} />
                    </View>
                 </View>
                 
                 <View style={styles.timerSection}>
                   <Text style={styles.timerLabel}>REAL-TIME VALIDITY</Text>
                   <Text style={styles.timerValue}>{timeLeft || '...'}</Text>
                   
                   <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${Math.min(Math.max(percentageLeft, 0), 100)}%` }]} />
                   </View>
                 </View>
               </View>

               <View style={styles.secondaryActionsRow}>
                 <TouchableOpacity style={styles.actionBtn} onPress={handleReset}>
                    <Text style={styles.actionBtnIcon}>✕</Text>
                    <Text style={styles.actionBtnText}>END SESSION</Text>
                 </TouchableOpacity>
                 <TouchableOpacity style={styles.actionBtn} onPress={() => renderFallback('Save to Device')}>
                    <Text style={styles.actionBtnIcon}>💾</Text>
                    <Text style={styles.actionBtnText}>SAVE CODE</Text>
                 </TouchableOpacity>
               </View>
            </View>

          </ScrollView>
        </View>
     );
  }

  // Configuration Visual
  return (
    <View style={styles.container}>
      {renderHeader()}
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Archival Header */}
        <View style={styles.archivalHeader}>
           <View style={styles.accentLine} />
           <View>
             <Text style={styles.facultyLabel}>SABARAGAMUWA UNIVERSITY</Text>
             <Text style={styles.pageTitle}>QR Session Generator</Text>
           </View>
        </View>

        <View style={styles.configSection}>
           <View style={styles.formBox}>
              <Text style={styles.formTitle}>Session Details</Text>

              {/* Subject Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>SUBJECT / COURSE</Text>
                <View style={styles.inputWrapper}>
                   <Text style={styles.inputIcon}>🎓</Text>
                   <TextInput
                      style={styles.input}
                      placeholder="e.g. CS101: Intro to Programming"
                      placeholderTextColor={COLORS.outline}
                      value={courseId}
                      onChangeText={setCourseId}
                      autoCapitalize="characters"
                   />
                </View>
              </View>

              {/* Location Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>LECTURE HALL / LOCATION</Text>
                <View style={styles.inputWrapper}>
                   <Text style={styles.inputIcon}>📍</Text>
                   <TextInput
                      style={styles.input}
                      placeholder="e.g. Main Lecture Hall 01"
                      placeholderTextColor={COLORS.outline}
                      value={locationName}
                      onChangeText={setLocationName}
                   />
                </View>
              </View>

              {/* Duration Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>SESSION DURATION (MINS)</Text>
                <View style={styles.inputWrapper}>
                   <Text style={styles.inputIcon}>⏳</Text>
                   <TextInput
                      style={styles.input}
                      placeholder="60"
                      placeholderTextColor={COLORS.outline}
                      value={duration}
                      onChangeText={setDuration}
                      keyboardType="numeric"
                   />
                </View>
              </View>
              
              <TouchableOpacity style={styles.generateButton} onPress={handleGenerate} disabled={loading}>
                 {loading ? <ActivityIndicator color={COLORS.onPrimary}/> : (
                   <>
                     <Text style={styles.generateButtonIcon}>🔲</Text>
                     <Text style={styles.generateButtonText}>GENERATE QR CODE</Text>
                   </>
                 )}
              </TouchableOpacity>
           </View>
           
           {/* Guidance Info */}
           <View style={styles.guidanceBox}>
              <Text style={styles.guidanceIcon}>ℹ️</Text>
              <Text style={styles.guidanceText}>
                The generated QR code will be unique to this session. Students must scan the code using the official Attendance Mobile App to verify their location and timestamp.
              </Text>
           </View>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
    paddingBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuIconContainer: {
    padding: 8,
    borderRadius: 8,
  },
  menuIcon: {
    fontSize: 20,
    color: '#1e3a8a', // primary
  },
  brandTitle: {
    fontSize: 20,
    color: '#1e3a8a',
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surfaceContainerHigh,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)'
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 40,
  },
  scrollContentActive: {
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 60,
    alignItems: 'center',
  },
  archivalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 40,
  },
  accentLine: {
    width: 3,
    height: 50,
    backgroundColor: COLORS.secondary,
    marginRight: 16,
    marginTop: 6,
  },
  facultyLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.secondary,
    marginBottom: 4,
  },
  pageTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  configSection: {
    gap: 32,
  },
  formBox: {
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 24,
    borderRadius: 12,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.onSurfaceVariant,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.outlineVariant,
    paddingBottom: 8,
  },
  inputIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.onSurface,
    padding: 0,
  },
  generateButton: {
    backgroundColor: COLORS.primaryContainer,
    borderRadius: 6,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  generateButtonIcon: {
    color: COLORS.onPrimary,
    fontSize: 18,
  },
  generateButtonText: {
    color: COLORS.onPrimary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  guidanceBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    padding: 16,
    borderRadius: 8,
    gap: 12,
  },
  guidanceIcon: {
    fontSize: 18,
    color: COLORS.secondary,
  },
  guidanceText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  activeWrapper: {
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  qrGlassBox: {
    width: '100%',
    backgroundColor: COLORS.white,
    padding: 40,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    alignItems: 'center',
    overflow: 'hidden',
  },
  qrBgDecoration1: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 150,
    height: 150,
    backgroundColor: 'rgba(0, 17, 58, 0.05)',
    borderRadius: 75,
  },
  qrBgDecoration2: {
    position: 'absolute',
    bottom: -50,
    left: -50,
    width: 150,
    height: 150,
    backgroundColor: 'rgba(119, 90, 25, 0.05)',
    borderRadius: 75,
  },
  qrInnerWhite: {
    backgroundColor: COLORS.surface,
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    marginBottom: 32,
    zIndex: 2,
  },
  qrImageWrap: {
    width: 200,
    height: 200,
    backgroundColor: '#fff',
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.surfaceContainerHigh,
    borderRadius: 8,
  },
  qrImage: {
    width: '100%',
    height: '100%',
  },
  timerSection: {
    alignItems: 'center',
    width: '100%',
    zIndex: 2,
  },
  timerLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.onSurfaceVariant,
    marginBottom: 8,
  },
  timerValue: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 16,
  },
  progressBarBg: {
    width: '100%',
    height: 6,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
    borderRadius: 3,
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 32,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  actionBtnIcon: {
    fontSize: 16,
  },
  actionBtnText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.primary,
  }
});
