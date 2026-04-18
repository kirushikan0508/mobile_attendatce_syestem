import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, ActivityIndicator, Platform, Dimensions, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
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
  onPrimaryContainer: '#758dd5',
  secondary: '#775a19',
  onSecondary: '#ffffff',
  surfaceContainerLow: '#f3f3f3',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerHigh: '#e8e8e8',
  surfaceContainerHighest: '#e2e2e2',
  outline: '#757682',
  outlineVariant: '#c5c6d2',
  onSurfaceVariant: '#444650',
  errorContainer: '#ffdad6',
  error: '#ba1a1a',
  emerald700: '#047857',
  blue900: '#1e3a8a',
};

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ present: 0, total: 0, percentage: 0 });

  useEffect(() => {
    (async () => {
       try {
          const response = await api.get(`/attendance/student/${user.student_id}`);
          const records = response.data.records || [];
          const present = records.filter(r => r.status === 'present').length;
          const total = records.length;
          const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
          setStats({ present, total, percentage });
       } catch (err) {
          console.log(err);
       } finally {
          setLoading(false);
       }
    })();
  }, []);

  const handleActionClick = (feature) => {
    Alert.alert('Configuration Locked', `Updating your ${feature} requires administrative approval from the faculty registrar.`);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={styles.headerAvatarContainer}>
           <Image 
             source={{uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDXvy7HWUTJAcQ-O-_yUAElrWx3f4g9OWn56jrg69komI862irJLVNcQ7kFWcg3aZZeQzRBNVRb8mJarVQc_9euSv2AAvPSW-sLFVB1xoxh5dkYU9_5gvdV3NjaF3FQfIsVOXvlDHpz-_jOpP06C0VZxe5E5zdMJZQ2VYuMv-PppB2HwVR71_gTeFrEQ0GuztxMTexFUiOMlmVzr1T59lzLM9j7_jDRmk3CLT_1bwNdcZunm4Iul9bSMgPIifK3foj8f-XzC5YkfvM'}} 
             style={styles.headerAvatar} 
           />
        </View>
        <Text style={styles.brandTitle}>The Academic Curator</Text>
      </View>
      <TouchableOpacity style={styles.settingsIcon} onPress={() => navigation.navigate('SettingsScreen')}>
         <Text style={{fontSize: 20}}>⚙️</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Identity Section */}
        <View style={styles.identitySection}>
           <View style={styles.profileImageWrapper}>
              <View style={styles.profileImageContainer}>
                 <Image 
                   source={{uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDXvy7HWUTJAcQ-O-_yUAElrWx3f4g9OWn56jrg69komI862irJLVNcQ7kFWcg3aZZeQzRBNVRb8mJarVQc_9euSv2AAvPSW-sLFVB1xoxh5dkYU9_5gvdV3NjaF3FQfIsVOXvlDHpz-_jOpP06C0VZxe5E5zdMJZQ2VYuMv-PppB2HwVR71_gTeFrEQ0GuztxMTexFUiOMlmVzr1T59lzLM9j7_jDRmk3CLT_1bwNdcZunm4Iul9bSMgPIifK3foj8f-XzC5YkfvM'}} 
                   style={styles.profileImage}
                 />
              </View>
              <View style={styles.verifiedBadge}>
                 <Text style={styles.verifiedIcon}>✓</Text>
              </View>
           </View>
           <View style={styles.identityText}>
              <View style={styles.labelRow}>
                 <View style={styles.accentLine} />
                 <Text style={styles.scholarLabel}>SCHOLAR PROFILE</Text>
              </View>
              <Text style={styles.userName}>{user?.name || 'Alexander J. Sterling'}</Text>
              <Text style={styles.userId}>ID: {user?.student_id || 'SAB-2024-001'}</Text>
           </View>
        </View>

        {/* Bento Grid: Overview & Action */}
        <View style={styles.bentoContainer}>
           
           {/* Attendance Overview Card */}
           <View style={styles.overviewCard}>
              <Text style={styles.cardTitle}>Attendance Overview</Text>
              
              <View style={styles.overviewContent}>
                 <View style={styles.ringGraphic}>
                    <View style={[styles.ringFill, { transform: [{ rotate: '45deg' }] }]} />
                    <View style={styles.ringInner}>
                       <Text style={styles.ringPercentage}>{stats.percentage}%</Text>
                       <Text style={styles.ringSub}>CURRENT</Text>
                    </View>
                 </View>
                 
                 <View style={styles.overviewStats}>
                    <View style={styles.miniStat}>
                       <Text style={styles.miniLabel}>PRESENT</Text>
                       <Text style={styles.miniVal}>{stats.present} <Text style={styles.miniUnit}>Sessions</Text></Text>
                    </View>
                    <View style={styles.miniStat}>
                       <Text style={styles.miniLabel}>ABSENT</Text>
                       <Text style={[styles.miniVal, {color: COLORS.error}]}>0{Math.max(0, 10 - stats.present)} <Text style={styles.miniUnit}>Sessions</Text></Text>
                    </View>
                 </View>
              </View>
              
              <View style={styles.cardDecoration} />
           </View>

           {/* Curated Progress Side Card */}
           <View style={styles.progressCard}>
              <Text style={styles.progressIcon}>📖</Text>
              <Text style={styles.progressTitle}>Curated Progress</Text>
              <Text style={styles.progressSub}>Your academic consistency is above the faculty average. Maintain 85% for honors eligibility.</Text>
              
              <TouchableOpacity style={styles.transcriptBtn} onPress={() => handleActionClick('Transcript')}>
                 <Text style={styles.transcriptBtnText}>VIEW FULL TRANSCRIPT</Text>
              </TouchableOpacity>
           </View>

        </View>

        {/* Configurations List */}
        <View style={styles.configList}>
           <View style={styles.listHeader}>
              <View style={styles.hLine} />
              <Text style={styles.listSectionLabel}>ACCOUNT CONFIGURATIONS</Text>
           </View>

           {/* Personal Info */}
           <TouchableOpacity style={styles.listItem} onPress={() => navigation.navigate('EditProfile')}>
              <View style={styles.listItemLeft}>
                 <View style={styles.listIconBox}>
                    <Text style={{fontSize: 18}}>👤</Text>
                 </View>
                 <View>
                    <Text style={styles.itemTitle}>Personal Information</Text>
                    <Text style={styles.itemSub}>{user?.name}, Faculty of {user?.course || 'Applied Sciences'}</Text>
                 </View>
              </View>
              <Text style={styles.chevron}>›</Text>
           </TouchableOpacity>

           {/* Security */}
           <TouchableOpacity style={styles.listItem} onPress={() => handleActionClick('Security Settings')}>
              <View style={styles.listItemLeft}>
                 <View style={styles.listIconBox}>
                    <Text style={{fontSize: 18}}>🛡️</Text>
                 </View>
                 <View>
                    <Text style={styles.itemTitle}>Security & Privacy</Text>
                    <Text style={styles.itemSub}>Change Password, Biometric Authentication</Text>
                 </View>
              </View>
              <Text style={styles.chevron}>›</Text>
           </TouchableOpacity>

           {/* App Settings */}
           <TouchableOpacity style={styles.listItem} onPress={() => navigation.navigate('SettingsScreen')}>
              <View style={styles.listItemLeft}>
                 <View style={styles.listIconBox}>
                    <Text style={{fontSize: 18}}>⚙️</Text>
                 </View>
                 <View>
                    <Text style={styles.itemTitle}>App Settings</Text>
                    <Text style={styles.itemSub}>Notification Preferences, Anthology Theme</Text>
                 </View>
              </View>
              <Text style={styles.chevron}>›</Text>
           </TouchableOpacity>

           {/* Logout */}
           <TouchableOpacity style={styles.logoutItem} onPress={logout}>
              <View style={styles.listItemLeft}>
                 <View style={styles.logoutIconBox}>
                    <Text style={{fontSize: 18}}>🚪</Text>
                 </View>
                 <View>
                    <Text style={styles.logoutTitle}>Session</Text>
                    <Text style={styles.logoutSub}>Logout from current device</Text>
                 </View>
              </View>
              <Text style={styles.logoutArrow}>→</Text>
           </TouchableOpacity>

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
    borderBottomColor: 'rgba(0,17,58,0.05)',
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerAvatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceContainerHighest,
    overflow: 'hidden',
  },
  headerAvatar: {
    width: '100%',
    height: '100%',
  },
  brandTitle: {
    fontSize: 18,
    color: COLORS.blue900,
    fontStyle: 'italic',
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  settingsIcon: {
    padding: 6,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 60,
  },
  identitySection: {
    flexDirection: width > 768 ? 'row' : 'column',
    alignItems: width > 768 ? 'flex-end' : 'center',
    gap: 32,
    marginBottom: 48,
  },
  profileImageWrapper: {
    position: 'relative',
  },
  profileImageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.surfaceContainerLowest,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: COLORS.surfaceContainerLowest,
    ...THEME_COLORS.SHADOWS?.medium,
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    backgroundColor: COLORS.secondary,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedIcon: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  identityText: {
    textAlign: width > 768 ? 'left' : 'center',
    alignItems: width > 768 ? 'flex-start' : 'center',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  accentLine: {
    width: 2,
    height: 18,
    backgroundColor: COLORS.secondary,
  },
  scholarLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.secondary,
  },
  userName: {
    fontSize: 34,
    fontWeight: '700',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
    textAlign: width > 768 ? 'left' : 'center',
  },
  userId: {
    fontSize: 11,
    letterSpacing: 2,
    color: COLORS.onSurfaceVariant,
    opacity: 0.7,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  bentoContainer: {
    flexDirection: width > 768 ? 'row' : 'column',
    gap: 24,
    marginBottom: 48,
  },
  overviewCard: {
    flex: 2,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 16,
    padding: 32,
    borderWidth: 1,
    borderColor: 'rgba(0,17,58,0.05)',
    ...THEME_COLORS.SHADOWS?.small,
    overflow: 'hidden',
  },
  cardTitle: {
    fontSize: 22,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 32,
  },
  overviewContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
  },
  ringGraphic: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 8,
    borderColor: COLORS.surfaceContainerHigh,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  ringFill: {
    position: 'absolute',
    borderWidth: 8,
    borderColor: COLORS.primary,
    width: 100,
    height: 100,
    borderRadius: 50,
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
  },
  ringInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringPercentage: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.primary,
  },
  ringSub: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.onSurfaceVariant,
  },
  overviewStats: {
    flex: 1,
    gap: 12,
  },
  miniStat: {
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 12,
    borderRadius: 8,
  },
  miniLabel: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.onSurfaceVariant,
    marginBottom: 4,
  },
  miniVal: {
    fontSize: 20,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  miniUnit: {
    fontSize: 10,
    color: 'rgba(0,0,0,0.3)',
  },
  cardDecoration: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 80,
    height: 80,
    backgroundColor: 'rgba(0,17,58,0.03)',
    borderRadius: 40,
  },
  progressCard: {
    flex: 1,
    backgroundColor: COLORS.primaryContainer,
    borderRadius: 16,
    padding: 32,
    justifyContent: 'space-between',
    ...THEME_COLORS.SHADOWS?.medium,
  },
  progressIcon: {
    fontSize: 24,
    marginBottom: 16,
  },
  progressTitle: {
    fontSize: 18,
    color: '#fff',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 8,
  },
  progressSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 18,
    marginBottom: 20,
  },
  transcriptBtn: {
    backgroundColor: COLORS.secondary,
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  transcriptBtnText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  configList: {
    gap: 16,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  hLine: {
    width: 32,
    height: 1,
    backgroundColor: COLORS.outlineVariant,
  },
  listSectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.onSurfaceVariant,
  },
  listItem: {
    backgroundColor: COLORS.surfaceContainerLow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: 16,
  },
  listItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  listIconBox: {
    width: 44,
    height: 44,
    backgroundColor: '#fff',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    ...THEME_COLORS.SHADOWS?.small,
  },
  itemTitle: {
    fontSize: 16,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  itemSub: {
    fontSize: 11,
    color: COLORS.onSurfaceVariant,
    marginTop: 2,
  },
  chevron: {
    fontSize: 24,
    color: COLORS.outlineVariant,
  },
  logoutItem: {
    backgroundColor: 'rgba(186, 26, 26, 0.05)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderRadius: 16,
    marginTop: 16,
  },
  logoutIconBox: {
    width: 44,
    height: 44,
    backgroundColor: '#fff',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutTitle: {
    fontSize: 16,
    color: COLORS.error,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  logoutSub: {
    fontSize: 11,
    color: 'rgba(186, 26, 26, 0.6)',
    marginTop: 2,
  },
  logoutArrow: {
    fontSize: 20,
    color: 'rgba(186, 26, 26, 0.3)',
  }
});
