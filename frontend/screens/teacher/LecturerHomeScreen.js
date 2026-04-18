import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl, ActivityIndicator, Modal, Image, Alert, Dimensions, Platform } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { COLORS as THEME_COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

const { width } = Dimensions.get('window');

// Local colors mapped from tailwind config
const COLORS = {
  ...THEME_COLORS,
  surface: '#f9f9f9',
  onSurface: '#1a1c1c',
  primary: '#00113a',
  onPrimary: '#ffffff',
  primaryContainer: '#002366',
  onPrimaryContainer: '#758dd5',
  secondary: '#775a19',
  onSecondaryContainer: '#785a1a',
  secondaryContainer: '#fed488',
  surfaceContainerLow: '#f3f3f3',
  surfaceContainerHigh: '#e8e8e8',
  surfaceContainerHighest: '#e2e2e2',
  surfaceContainerLowest: '#ffffff',
  outline: '#757682',
  outlineVariant: '#c5c6d2',
  onSurfaceVariant: '#444650',
  errorContainer: '#ffdad6',
  error: '#ba1a1a',
  amber100: '#fef3c7',
  amber200: '#fde68a',
  amber700: '#b45309',
  amber900: '#78350f',
  blue900: '#1e3a8a',
  stone50: '#fafaf9',
  stone200: '#e7e5e4',
  slate500: '#64748b',
};

export default function LecturerHomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  
  // Data
  const [sessions, setSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  // UI States
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showBellsModal, setShowBellsModal] = useState(false);

  const fetchDashboardData = async () => {
    try {
      if (!user || !user.lecturer_id) {
         setLoading(false);
         return;
      }
      const [sessRes, notifRes] = await Promise.all([
         api.get(`/sessions/lecturer/${user.lecturer_id}`),
         api.get(`/notifications/lecturer/${user.lecturer_id}`)
      ]);
      
      const resSessions = sessRes.data.sessions || [];
      // Sort sessions by date descending
      setSessions(resSessions.sort((a,b) => new Date(b.date_time) - new Date(a.date_time)));
      setNotifications(notifRes.data.notifications || []);
      setUnreadCount(notifRes.data.unread_count || 0);
      setLoading(false);
    } catch (err) {
      showToast('Error syncing dashboard', 'error');
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboardData(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const fireReadNotifications = async () => {
     setShowBellsModal(true);
     if (unreadCount > 0) {
        try {
           await api.patch(`/notifications/lecturer/${user.lecturer_id}/read-all`);
           setUnreadCount(0); // optimistically update
        } catch (e) {
           console.log(e);
        }
     }
  };
  
  const handleNotImplemented = (feature) => {
    Alert.alert("Coming Soon", `The ${feature} feature is currently under development.`);
  };

  if (loading) {
    return <View style={[styles.container, {justifyContent:'center'}]}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  // Calculate Mock/Simple Analytics based on sessions for now
  const activeSessionsToday = sessions.filter(s => s.is_active).length;
  // Fallback values for visual completion
  const averageAttendance = "92%";
  const lowAttendanceAlerts = "03";

  return (
    <View style={styles.container}>
      {/* Header (Glass-like visually) */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatarContainer}>
            <Image 
              source={{uri: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'}} 
              style={styles.avatar} 
            />
          </View>
          <Text style={styles.brandTitle}>The Academic Curator</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.bellBtn} onPress={fireReadNotifications}>
            {/* React Native representation of material icon */}
            <Text style={styles.iconText}>🔔</Text> 
            {unreadCount > 0 && <View style={styles.activeDot} />}
          </TouchableOpacity>
          <View style={styles.headerDivider} />
          <TouchableOpacity onPress={logout}>
            <Text style={styles.iconText}>🚪</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* Archival Header Section */}
        <View style={styles.archivalSection}>
          <View style={styles.welcomeBlock}>
             <View style={styles.accentLine} />
             <View>
               <Text style={styles.facultyLabel}>FACULTY OF COMPUTING</Text>
               <Text style={styles.welcomeText}>Welcome back,</Text>
               <Text style={styles.professorText}>{user?.name?.split(' ')[0] || 'Professor'}</Text>
             </View>
          </View>
          <TouchableOpacity 
            style={styles.qrButton} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Launch QR')}
          >
            <Text style={styles.qrButtonIcon}>🔲</Text>
            <Text style={styles.qrButtonText}>GENERATE QR CODE</Text>
          </TouchableOpacity>
        </View>

        {/* Schedule & History Column */}
        <View style={styles.mainColumn}>
          
          {/* Today's Academic Schedule */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Today's Academic Schedule</Text>
              <Text style={styles.sectionDate}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase()}</Text>
            </View>

            <View style={styles.cardsContainer}>
              {sessions.length > 0 ? sessions.map((item, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={styles.scheduleCard}
                  activeOpacity={0.7}
                  onPress={() => navigation.navigate('AttendanceList', { session_id: item.session_id, course_id: item.course_id })}
                >
                  <View style={styles.scheduleTimeBox}>
                    <Text style={styles.scheduleTime}>{new Date(item.date_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}).split(' ')[0]}</Text>
                    <Text style={styles.scheduleAmPm}>{new Date(item.date_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}).split(' ')[1] || 'AM'}</Text>
                  </View>
                  <View style={styles.verticalDivider} />
                  <View style={styles.scheduleInfo}>
                    <Text style={styles.courseName}>{item.course_id}</Text>
                    <Text style={styles.courseLocation}>{item.is_active ? 'Currently Active' : 'Session Ended'} • <Text style={styles.facultyTag}>Faculty of Computing</Text></Text>
                  </View>
                  <Text style={styles.arrowIcon}>➔</Text>
                </TouchableOpacity>
              )) : (
                 <View style={styles.emptyWrap}>
                    <Text style={styles.emptyText}>No sessions scheduled for today.</Text>
                 </View>
              )}
            </View>
          </View>

          {/* Insightful Analytics */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionTitle}>Insightful Analytics</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.analyticsScroll}>
              <View style={[styles.statCard, styles.statCardWhite]}>
                <Text style={styles.statIconDark}>📚</Text>
                <Text style={styles.statValueDark}>{activeSessionsToday < 10 ? `0${activeSessionsToday}` : activeSessionsToday}</Text>
                <Text style={styles.statLabelLight}>ACTIVE SESSIONS TODAY</Text>
              </View>
              <View style={[styles.statCard, styles.statCardWhite]}>
                <Text style={styles.statIconDark}>📈</Text>
                <Text style={styles.statValueDark}>{averageAttendance}</Text>
                <Text style={styles.statLabelLight}>AVERAGE ATTENDANCE</Text>
              </View>
              <View style={[styles.statCard, styles.statCardBlue]}>
                <Text style={styles.statIconLight}>⚠️</Text>
                <Text style={styles.statValueLight}>{lowAttendanceAlerts}</Text>
                <Text style={styles.statLabelBlue}>LOW ATTENDANCE ALERTS</Text>
              </View>
            </ScrollView>
          </View>

          {/* Right Column / Curator's Toolbox */}
          <View style={styles.toolboxCard}>
            <Text style={styles.toolboxTitle}>Curator's Toolbox</Text>
            
            <TouchableOpacity style={styles.toolboxBtn} onPress={() => navigation.navigate('Reports')}>
              <View style={styles.toolboxBtnLeft}>
                <Text style={styles.toolboxBtnIcon}>📊</Text>
                <Text style={styles.toolboxBtnText}>GENERATE REPORTS</Text>
              </View>
              <Text style={styles.toolboxBtnArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.toolboxBtn} onPress={() => navigation.navigate('AttendanceList', { session_id: sessions[0]?.session_id || '', course_id: '' })}>
              <View style={styles.toolboxBtnLeft}>
                <Text style={styles.toolboxBtnIcon}>📋</Text>
                <Text style={styles.toolboxBtnText}>VIEW ATTENDANCE</Text>
              </View>
              <Text style={styles.toolboxBtnArrow}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.toolboxBtn} onPress={() => handleNotImplemented('Student Comms')}>
              <View style={styles.toolboxBtnLeft}>
                <Text style={styles.toolboxBtnIcon}>✉️</Text>
                <Text style={styles.toolboxBtnText}>STUDENT COMMS</Text>
              </View>
              <Text style={styles.toolboxBtnArrow}>›</Text>
            </TouchableOpacity>
          </View>

          {/* Faculty Banner Placeholder & Quote */}
          <View style={styles.quoteBlock}>
            <Text style={styles.quoteText}>
              "The educator is not just a conveyor of information, but a curator of curiosity and a guardian of intellectual rigor."
            </Text>
          </View>
          
        </View>
      </ScrollView>

      {/* Notifications Modal */}
      <Modal visible={showBellsModal} animationType="slide" presentationStyle="pageSheet" transparent={false}>
         <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
               <Text style={styles.modalTitle}>Security Alerts</Text>
               <TouchableOpacity onPress={() => setShowBellsModal(false)}>
                  <Text style={styles.modalClose}>Close</Text>
               </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalList}>
               {notifications.length === 0 ? (
                  <Text style={{textAlign:'center', marginTop:40, color:COLORS.textMuted}}>No alerts fired yet.</Text>
               ) : (
                 notifications.map((item, idx) => (
                  <View key={idx} style={styles.notifCard}>
                     <Text style={styles.notifMsg}>{item.message}</Text>
                     <Text style={styles.notifDate}>{new Date(item.createdAt).toLocaleString()}</Text>
                  </View>
                 ))
               )}
            </ScrollView>
         </View>
      </Modal>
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
    backgroundColor: 'rgba(249, 249, 249, 0.9)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceContainerHigh,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  brandTitle: {
    fontSize: 18,
    color: '#1e3a8a', // blue-900
    fontStyle: 'italic',
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconText: {
    fontSize: 22,
    color: COLORS.slate500,
  },
  headerDivider: {
    height: 20,
    width: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  bellBtn: {
    position: 'relative'
  },
  activeDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  archivalSection: {
    marginTop: 24,
    marginBottom: 32,
    flexDirection: width > 768 ? 'row' : 'column',
    justifyContent: 'space-between',
    alignItems: width > 768 ? 'flex-end' : 'flex-start',
    gap: 20,
  },
  welcomeBlock: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
    marginBottom: 6,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: '300',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  professorText: {
    fontSize: 32,
    fontStyle: 'italic',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  qrButton: {
    backgroundColor: COLORS.primaryContainer,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
  },
  qrButtonText: {
    color: COLORS.onPrimary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  qrButtonIcon: {
    color: COLORS.onPrimary,
    fontSize: 16,
  },
  mainColumn: {
    gap: 32,
  },
  sectionContainer: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
  },
  sectionDate: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
    color: COLORS.outline,
  },
  cardsContainer: {
    gap: 12,
  },
  scheduleCard: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 10,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scheduleTimeBox: {
    alignItems: 'center',
    minWidth: 60,
  },
  scheduleTime: {
    fontSize: 18,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  scheduleAmPm: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.outline,
  },
  verticalDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginHorizontal: 16,
  },
  scheduleInfo: {
    flex: 1,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 4,
  },
  courseLocation: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
  },
  facultyTag: {
    fontStyle: 'italic',
    color: COLORS.secondary,
  },
  arrowIcon: {
    color: COLORS.outline,
    fontSize: 18,
  },
  emptyWrap: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 10,
  },
  emptyText: {
    color: COLORS.onSurfaceVariant,
    fontSize: 14,
  },
  analyticsScroll: {
    gap: 16,
    paddingVertical: 10,
  },
  statCard: {
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    minWidth: 150,
  },
  statCardWhite: {
    backgroundColor: COLORS.surfaceContainerLowest,
    borderColor: 'rgba(0,0,0,0.05)',
    ...SHADOWS?.small,
  },
  statCardBlue: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    ...SHADOWS?.medium,
  },
  statIconDark: {
    fontSize: 24,
    marginBottom: 12,
  },
  statIconLight: {
    fontSize: 24,
    marginBottom: 12,
  },
  statValueDark: {
    fontSize: 32,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
  },
  statValueLight: {
    fontSize: 32,
    color: COLORS.white,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
  },
  statLabelLight: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.outlineVariant,
  },
  statLabelBlue: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    color: '#b3c5ff', // primary-fixed-dim
  },
  toolboxCard: {
    backgroundColor: COLORS.white,
    padding: 24,
    borderRadius: 12,
    ...SHADOWS?.small,
    marginTop: 8,
  },
  toolboxTitle: {
    fontSize: 18,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 16,
  },
  toolboxBtn: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 8,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  toolboxBtnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toolboxBtnIcon: {
    fontSize: 18,
  },
  toolboxBtnText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.onSurface,
  },
  toolboxBtnArrow: {
    fontSize: 18,
    color: COLORS.outlineVariant,
    fontWeight: 'bold',
  },
  quoteBlock: {
    padding: 24,
    borderLeftWidth: 2,
    borderLeftColor: COLORS.secondary,
    backgroundColor: 'rgba(0,0,0,0.01)',
  },
  quoteText: {
    fontStyle: 'italic',
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.primaryContainer,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
  },
  modalClose: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  modalList: {
    padding: 16,
  },
  notifCard: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    ...SHADOWS?.small,
  },
  notifMsg: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  notifDate: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 4,
  }
});
