import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, RefreshControl, ActivityIndicator, Modal } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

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
      // Parallel requests mapping locally
      const [sessRes, notifRes] = await Promise.all([
         api.get(`/sessions/lecturer/${user.lecturer_id}`),
         api.get(`/notifications/lecturer/${user.lecturer_id}`)
      ]);
      
      setSessions(sessRes.data.sessions);
      setNotifications(notifRes.data.notifications);
      setUnreadCount(notifRes.data.unread_count);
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

  if (loading) {
    return <View style={[styles.container, {justifyContent:'center'}]}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  const renderSessionCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.sessionCard}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('AttendanceList', { session_id: item.session_id, course_id: item.course_id })}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.courseCode}>{item.course_id}</Text>
        <View style={[styles.badge, item.is_active ? styles.badgeActive : styles.badgeInactive]}>
          <Text style={[styles.badgeText, item.is_active ? styles.textActive : styles.textInactive]}>
            {item.is_active ? 'ACTIVE' : 'ENDED'}
          </Text>
        </View>
      </View>
      <Text style={styles.dateText}>
        {new Date(item.date_time).toLocaleDateString()} • {new Date(item.date_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
      </Text>
      
      <View style={styles.cardFooter}>
        <Text style={styles.cardLink}>View Session Attendance ➔</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Lecturer Dashboard</Text>
          <Text style={styles.courseText}>{user?.name}</Text>
        </View>
        <View style={styles.headerRight}>
           <TouchableOpacity style={styles.bellBtn} onPress={fireReadNotifications}>
              <Text style={styles.bellIcon}>🔔</Text>
              {unreadCount > 0 && (
                 <View style={styles.badgeIndicator}>
                   <Text style={styles.badgeNum}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                 </View>
              )}
           </TouchableOpacity>
           <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
             <Text style={styles.logoutBtnText}>Logout</Text>
           </TouchableOpacity>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Tracked Sessions</Text>
        <Text style={styles.sectionCount}>{sessions.length} total</Text>
      </View>

      <FlatList
        data={sessions}
        keyExtractor={(item) => item.session_id}
        renderItem={renderSessionCard}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
             <Text style={styles.emptyIcon}>📋</Text>
             <Text style={styles.emptyText}>You haven't tracked any sessions yet.</Text>
          </View>
        }
      />

      {/* Notifications Modal */}
      <Modal visible={showBellsModal} animationType="slide" presentationStyle="formSheet" transparent={false}>
         <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
               <Text style={styles.modalTitle}>Security Alerts</Text>
               <TouchableOpacity onPress={() => setShowBellsModal(false)}>
                  <Text style={styles.modalClose}>Close</Text>
               </TouchableOpacity>
            </View>
            <FlatList 
               data={notifications}
               keyExtractor={item => item._id}
               contentContainerStyle={styles.modalList}
               ListEmptyComponent={<Text style={{textAlign:'center', marginTop:40, color:COLORS.textMuted}}>No alerts fired yet.</Text>}
               renderItem={({ item }) => (
                  <View style={styles.notifCard}>
                     <Text style={styles.notifMsg}>{item.message}</Text>
                     <Text style={styles.notifDate}>{new Date(item.createdAt).toLocaleString()}</Text>
                  </View>
               )}
            />
         </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingTop: 60, paddingBottom: SPACING.md,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  greeting: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.text },
  courseText: { fontSize: FONTS.sizes.md, color: COLORS.primary, fontWeight: '600', marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  bellBtn: { position: 'relative', padding: 4 },
  bellIcon: { fontSize: 24 },
  badgeIndicator: { position: 'absolute', top: -2, right: -4, backgroundColor: COLORS.error, borderRadius: 10, paddingHorizontal: 4, paddingVertical: 1 },
  badgeNum: { color: COLORS.white, fontSize: 10, fontWeight: 'bold' },
  logoutBtn: { backgroundColor: COLORS.background, paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border },
  logoutBtnText: { color: COLORS.error, fontWeight: '600', fontSize: FONTS.sizes.sm },
  
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingHorizontal: SPACING.lg, marginTop: SPACING.xl, marginBottom: SPACING.sm },
  sectionTitle: { fontSize: FONTS.sizes.lg, fontWeight: '800', color: COLORS.text },
  sectionCount: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '600' },
  
  listContainer: { paddingHorizontal: SPACING.lg, paddingBottom: 100 },
  sessionCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.lg, marginBottom: SPACING.sm, ...SHADOWS.small, borderWidth: 1, borderColor: COLORS.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  courseCode: { color: COLORS.text, fontSize: FONTS.sizes.lg, fontWeight: '800' },
  
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.round },
  badgeActive: { backgroundColor: 'rgba(52, 199, 89, 0.15)' },
  badgeInactive: { backgroundColor: 'rgba(95, 99, 104, 0.15)' },
  textActive: { color: COLORS.success, fontSize: 10, fontWeight: '800' },
  textInactive: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '800' },
  
  dateText: { color: COLORS.textSecondary, fontSize: FONTS.sizes.sm, marginBottom: SPACING.md },
  cardFooter: { borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: SPACING.sm, alignItems: 'flex-end' },
  cardLink: { color: COLORS.primary, fontSize: FONTS.sizes.sm, fontWeight: '700' },
  
  emptyWrap: { alignItems: 'center', marginTop: 100 },
  emptyIcon: { fontSize: 40, marginBottom: SPACING.md },
  emptyText: { textAlign: 'center', color: COLORS.textSecondary, fontSize: FONTS.sizes.md },

  modalContainer: { flex: 1, backgroundColor: COLORS.surface },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.xl, paddingTop: 60, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  modalTitle: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.text },
  modalClose: { color: COLORS.primary, fontWeight: 'bold', fontSize: FONTS.sizes.md },
  modalList: { padding: SPACING.md },
  notifCard: { backgroundColor: COLORS.white, padding: SPACING.md, borderRadius: RADIUS.md, marginBottom: SPACING.sm, ...SHADOWS.small },
  notifMsg: { color: COLORS.text, fontSize: FONTS.sizes.md, fontWeight: '600' },
  notifDate: { color: COLORS.textMuted, fontSize: FONTS.sizes.xs, marginTop: 4 }
});
