import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Switch, Platform, Dimensions, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { COLORS as THEME_COLORS } from '../../constants/theme';

const { width } = Dimensions.get('window');

const COLORS = {
  ...THEME_COLORS,
  surface: '#f9f9f9',
  onSurface: '#1a1c1c',
  primary: '#00113a',
  onPrimary: '#ffffff',
  primaryContainer: '#002366',
  surfaceContainerLow: '#f3f3f3',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerHigh: '#e8e8e8',
  surfaceContainerHighest: '#e2e2e2',
  outline: '#757682',
  outlineVariant: '#c5c6d2',
  onSurfaceVariant: '#444650',
  secondary: '#775a19',
  error: '#ba1a1a',
};

export default function SettingsScreen({ navigation }) {
  const { user, logout } = useAuth();
  
  // Preference States
  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [theme, setTheme] = useState('Light');

  const handleAction = (label) => {
    Alert.alert('Institutional Portal', `The ${label} module is currently available through the university's web portal only.`);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <TouchableOpacity style={styles.moreBtn}>
          <Text style={styles.moreIcon}>⋮</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Summary Section */}
        <View style={styles.profileSummary}>
           <View style={styles.profileWrapper}>
              <Image 
                 source={{uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCb-z09hvstSQ-ejaEuauaa6U9_WmUli7JZSf6bmmV4cDlKhr3Z9J2Rc1GayCRLJkP7uJb7WPg8SSem3_KnxQWIOFDG1z045PIvUO7ZMqbMC1kBkbCIZWTo2gpDVnFXeTjFKpIAto36bQiySWJeD7z-JL-gcddwP3NcUSwkN4pceJ11werB0_50g6RD5GE0ICIkMd47BA2WBUS0Dbv4D5miiq-s9gLLZWsSFlN36s-xuHQ024qci9yjtUF3eR57r1OHdh4N6ZqAshE'}}
                 style={styles.summaryImage}
              />
              <View style={styles.verifiedBadge}>
                 <Text style={styles.vIcon}>✓</Text>
              </View>
           </View>
           
           <View style={styles.summaryInfo}>
              <View style={styles.labelRow}>
                 <View style={styles.accentLine} />
                 <Text style={styles.scholarLabel}>STUDENT PROFILE</Text>
              </View>
              <Text style={styles.userName}>{user?.name || 'Alexander J. Sterling'}</Text>
              <Text style={styles.userDetails}>Faculty of {user?.course || 'Management Studies'} • ID: {user?.student_id || 'SUSL/21/MGT/045'}</Text>
              
              <TouchableOpacity onPress={() => handleAction('Profile Edit')}>
                 <Text style={styles.editLink}>EDIT PROFILE</Text>
              </TouchableOpacity>
           </View>
        </View>

        {/* Configurations Area */}
        <View style={styles.mainGrid}>
           
           {/* Notifications */}
           <View style={styles.section}>
              <Text style={styles.sectionTitle}>Notification Preferences</Text>
              <View style={styles.configGroup}>
                 
                 <View style={styles.toggleRow}>
                    <View style={styles.rowLeft}>
                       <Text style={styles.rowIcon}>🔔</Text>
                       <Text style={styles.rowLabel}>Push Notifications</Text>
                    </View>
                    <Switch 
                       value={pushEnabled} 
                       onValueChange={setPushEnabled}
                       trackColor={{ false: COLORS.outlineVariant, true: COLORS.primary }}
                       thumbColor="#fff"
                    />
                 </View>

                 <View style={styles.toggleRow}>
                    <View style={styles.rowLeft}>
                       <Text style={styles.rowIcon}>✉️</Text>
                       <Text style={styles.rowLabel}>Email Alerts</Text>
                    </View>
                    <Switch 
                       value={emailEnabled} 
                       onValueChange={setEmailEnabled}
                       trackColor={{ false: COLORS.outlineVariant, true: COLORS.primary }}
                       thumbColor="#fff"
                    />
                 </View>

                 <View style={styles.toggleRow}>
                    <View style={styles.rowLeft}>
                       <Text style={styles.rowIcon}>🕒</Text>
                       <Text style={styles.rowLabel}>Session Reminders</Text>
                    </View>
                    <Switch 
                       value={remindersEnabled} 
                       onValueChange={setRemindersEnabled}
                       trackColor={{ false: COLORS.outlineVariant, true: COLORS.primary }}
                       thumbColor="#fff"
                    />
                 </View>

              </View>
           </View>

           {/* Language & Theme */}
           <View style={styles.section}>
              <Text style={styles.sectionTitle}>Language & Theme</Text>
              <View style={styles.pairGrid}>
                 
                 <View style={styles.miniCard}>
                    <Text style={styles.cardHint}>PREFERRED LANGUAGE</Text>
                    <TouchableOpacity style={styles.selectBtn} onPress={() => handleAction('Language')}>
                       <Text style={styles.selectText}>English</Text>
                       <Text style={styles.downArrow}>▼</Text>
                    </TouchableOpacity>
                 </View>

                 <View style={styles.miniCard}>
                    <Text style={styles.cardHint}>DISPLAY THEME</Text>
                    <View style={styles.themeToggle}>
                       <TouchableOpacity 
                          style={[styles.themeBtn, theme === 'Light' && styles.themeBtnActive]} 
                          onPress={() => setTheme('Light')}
                       >
                          <Text style={[styles.themeLabel, theme === 'Light' && styles.themeLabelActive]}>LIGHT</Text>
                       </TouchableOpacity>
                       <TouchableOpacity 
                          style={[styles.themeBtn, theme === 'Dark' && styles.themeBtnActive]} 
                          onPress={() => setTheme('Dark')}
                       >
                          <Text style={[styles.themeLabel, theme === 'Dark' && styles.themeLabelActive]}>DARK</Text>
                       </TouchableOpacity>
                    </View>
                 </View>

              </View>
           </View>

           {/* Support & Legal */}
           <View style={styles.section}>
              <Text style={styles.sectionTitle}>Support & Legal</Text>
              <View style={styles.supportBox}>
                 <TouchableOpacity style={styles.supportRow} onPress={() => handleAction('Support')}>
                    <View style={styles.rowLeft}>
                       <View style={styles.sIconBox}><Text style={styles.sIcon}>?</Text></View>
                       <Text style={styles.rowLabel}>Help & Support Center</Text>
                    </View>
                    <Text style={styles.chevron}>›</Text>
                 </TouchableOpacity>
                 <View style={styles.divider} />
                 <TouchableOpacity style={styles.supportRow} onPress={() => handleAction('Privacy')}>
                    <View style={styles.rowLeft}>
                       <View style={styles.sIconBox}><Text style={styles.sIcon}>⚖️</Text></View>
                       <Text style={styles.rowLabel}>Privacy Policy</Text>
                    </View>
                    <Text style={styles.chevron}>›</Text>
                 </TouchableOpacity>
                 <View style={styles.divider} />
                 <TouchableOpacity style={styles.supportRow} onPress={() => handleAction('Terms')}>
                    <View style={styles.rowLeft}>
                       <View style={styles.sIconBox}><Text style={styles.sIcon}>📄</Text></View>
                       <Text style={styles.rowLabel}>Terms of Service</Text>
                    </View>
                    <Text style={styles.chevron}>›</Text>
                 </TouchableOpacity>
              </View>
           </View>

           {/* App Info & Final Actions */}
           <View style={styles.footerSection}>
              <View style={styles.infoBadge}>
                 <View style={styles.logoCircle}>
                    <Text style={styles.logoTxt}>S</Text>
                 </View>
                 <Text style={styles.infoLabel}>APP INFORMATION</Text>
                 <Text style={styles.infoVal}>Version 2.4.0 (Build 2024.12)</Text>
                 <View style={styles.secureTag}>
                    <Text style={styles.secureTxt}>SECURE ACADEMIC LINK</Text>
                 </View>
              </View>

              <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                 <Text style={styles.logoutIcon}>🚪</Text>
                 <Text style={styles.logoutText}>LOGOUT</Text>
              </TouchableOpacity>
              
              <Text style={styles.sessionInfo}>Logged in since {new Date().toLocaleDateString()} • {new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</Text>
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
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
    backgroundColor: '#fff',
  },
  backBtn: {
    padding: 8,
    borderRadius: 12,
  },
  backIcon: {
    fontSize: 24,
    color: COLORS.primary,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  moreBtn: {
    padding: 8,
  },
  moreIcon: {
    fontSize: 24,
    color: COLORS.primary,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 60,
  },
  profileSummary: {
    flexDirection: width > 768 ? 'row' : 'column',
    alignItems: 'center',
    gap: 32,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 32,
    borderRadius: 16,
    ...THEME_COLORS.SHADOWS?.small,
    marginBottom: 48,
  },
  profileWrapper: {
    position: 'relative',
  },
  summaryImage: {
    width: 100,
    height: 100,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceContainerHigh,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -8,
    right: -8,
    backgroundColor: COLORS.secondary,
    padding: 4,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#fff',
  },
  vIcon: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  summaryInfo: {
    flex: 1,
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
    height: 20,
    backgroundColor: COLORS.secondary,
  },
  scholarLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.secondary,
  },
  userName: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
    textAlign: width > 768 ? 'left' : 'center',
  },
  userDetails: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    marginBottom: 16,
    textAlign: width > 768 ? 'left' : 'center',
  },
  editLink: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.primary,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,17,58,0.15)',
    paddingBottom: 2,
  },
  mainGrid: {
    gap: 48,
  },
  section: {
    gap: 24,
  },
  sectionTitle: {
    fontSize: 22,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  configGroup: {
    gap: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 16,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  rowIcon: {
    fontSize: 18,
    opacity: 0.6,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.onSurface,
  },
  pairGrid: {
    flexDirection: width > 768 ? 'row' : 'column',
    gap: 16,
  },
  miniCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 24,
    borderRadius: 16,
  },
  cardHint: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.onSurfaceVariant,
    marginBottom: 16,
  },
  selectBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(0,17,58,0.1)',
    paddingBottom: 8,
  },
  selectText: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '500',
  },
  downArrow: {
    fontSize: 10,
    color: COLORS.outline,
  },
  themeToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceContainerHigh,
    padding: 4,
    borderRadius: 12,
    gap: 4,
  },
  themeBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  themeBtnActive: {
    backgroundColor: COLORS.primary,
  },
  themeLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: 'rgba(0,17,58,0.4)',
  },
  themeLabelActive: {
    color: '#fff',
  },
  supportBox: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderRadius: 16,
    ...THEME_COLORS.SHADOWS?.small,
    overflow: 'hidden',
  },
  supportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
  },
  sIconBox: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(0,17,58,0.05)',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sIcon: {
    fontSize: 18,
    color: COLORS.primary,
  },
  chevron: {
    fontSize: 24,
    color: COLORS.outlineVariant,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.03)',
    marginHorizontal: 24,
  },
  footerSection: {
    alignItems: 'center',
    gap: 32,
    paddingTop: 16,
  },
  infoBadge: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 48,
    height: 48,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    ...THEME_COLORS.SHADOWS?.medium,
  },
  logoTxt: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  infoLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.onSurfaceVariant,
    marginBottom: 4,
  },
  infoVal: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  secureTag: {
    backgroundColor: COLORS.surfaceContainerHigh,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 100,
    marginTop: 16,
  },
  secureTxt: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.onSurfaceVariant,
  },
  logoutBtn: {
    width: '100%',
    backgroundColor: COLORS.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 18,
    borderRadius: 16,
    ...THEME_COLORS.SHADOWS?.medium,
  },
  logoutIcon: {
    fontSize: 20,
    color: '#fff',
  },
  logoutText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  sessionInfo: {
    fontSize: 11,
    fontStyle: 'italic',
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  }
});
