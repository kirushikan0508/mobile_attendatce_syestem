import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function StudentHistoryScreen() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHistory = async () => {
    try {
      const response = await api.get(`/attendance/student/${user.student_id}`);
      setHistory(response.data.records);
    } catch (err) {
      showToast('Failed to load history', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchHistory();
    setRefreshing(false);
  };

  if (loading) {
    return <View style={[styles.container, {justifyContent:'center'}]}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Attendance</Text>
        <Text style={styles.subtitle}>Records spanning all courses</Text>
      </View>

      <FlatList
        data={history}
        keyExtractor={(item) => item.attendance_id || item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
             <Text style={styles.emptyIcon}>📝</Text>
             <Text style={styles.emptyText}>No attendance records found.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardLeft}>
              <Text style={styles.courseCode}>{item.session_id?.course_id || 'Unknown Course'}</Text>
              <Text style={styles.dateText}>
                {new Date(item.date).toLocaleDateString()} • {new Date(item.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </Text>
            </View>
            <View style={[styles.statusBadge, item.status === 'present' ? styles.statusPresent : styles.statusAbsent]}>
              <Text style={[styles.statusText, item.status === 'present' ? styles.textPresent : styles.textAbsent]}>
                {item.status.toUpperCase()}
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: SPACING.lg, paddingTop: 60, paddingBottom: SPACING.md,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  title: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, marginTop: 2 },
  listContainer: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.md },
  
  card: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.white, padding: SPACING.md, borderRadius: RADIUS.md,
    marginBottom: SPACING.sm, borderWidth: 1, borderColor: COLORS.border, ...SHADOWS.small
  },
  cardLeft: { flex: 1 },
  courseCode: { fontSize: FONTS.sizes.md, fontWeight: 'bold', color: COLORS.text },
  dateText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 4 },
  
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.round },
  statusPresent: { backgroundColor: 'rgba(52, 199, 89, 0.15)' },
  statusAbsent: { backgroundColor: 'rgba(234, 67, 53, 0.15)' },
  textPresent: { color: COLORS.success },
  textAbsent: { color: COLORS.error },
  statusText: { fontSize: 10, fontWeight: '800' },
  
  emptyWrap: { alignItems: 'center', marginTop: 100 },
  emptyIcon: { fontSize: 40, marginBottom: SPACING.md },
  emptyText: { textAlign: 'center', color: COLORS.textSecondary, fontSize: FONTS.sizes.md }
});
