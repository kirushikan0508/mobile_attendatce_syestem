import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, StyleSheet, RefreshControl,
} from 'react-native';
import { attendanceAPI } from '../../services/api';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function AttendanceHistoryScreen() {
  const [records, setRecords] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetch = async () => {
    try {
      const { data } = await attendanceAPI.getMy();
      setRecords(data.records);
    } catch (err) {
      console.log('Fetch history error:', err.message);
    }
  };

  useEffect(() => { fetch(); }, []);

  const onRefresh = async () => { setRefreshing(true); await fetch(); setRefreshing(false); };

  const statusColors = {
    present: COLORS.success,
    late: COLORS.warning,
    absent: COLORS.error,
    excused: COLORS.info,
  };

  const methodIcons = { qr: '📱', face: '🤳', manual: '✍️', 'qr+face': '🔒' };

  const renderRecord = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <View style={styles.cardLeft}>
          <Text style={styles.courseName}>{item.course?.name || 'Unknown'}</Text>
          <Text style={styles.courseCode}>{item.course?.code}</Text>
          <Text style={styles.date}>
            {new Date(item.checkInTime).toLocaleDateString('en-US', {
              month: 'short', day: 'numeric', year: 'numeric',
              hour: '2-digit', minute: '2-digit',
            })}
          </Text>
        </View>
        <View style={styles.cardRight}>
          <View style={[styles.statusBadge, { backgroundColor: (statusColors[item.status] || COLORS.textMuted) + '20' }]}>
            <Text style={[styles.statusText, { color: statusColors[item.status] }]}>
              {item.status?.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.method}>
            {methodIcons[item.verificationMethod] || '❓'} {item.verificationMethod}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Attendance History</Text>
        <Text style={styles.subtitle}>{records.length} records</Text>
      </View>

      <FlatList
        data={records}
        keyExtractor={(item) => item._id}
        renderItem={renderRecord}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📊</Text>
            <Text style={styles.emptyText}>No attendance records yet</Text>
            <Text style={styles.emptySub}>Scan a QR code to get started</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 60 },
  header: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  title: { fontSize: FONTS.sizes.xxl, fontWeight: '700', color: COLORS.white },
  subtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, marginTop: SPACING.xs },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: 100 },
  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.sm, ...SHADOWS.small,
  },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between' },
  cardLeft: { flex: 1 },
  cardRight: { alignItems: 'flex-end' },
  courseName: { fontSize: FONTS.sizes.lg, fontWeight: '600', color: COLORS.text },
  courseCode: { fontSize: FONTS.sizes.sm, color: COLORS.primaryLight, marginTop: 2 },
  date: { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, marginTop: SPACING.xs },
  statusBadge: {
    paddingHorizontal: SPACING.sm, paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  statusText: { fontSize: FONTS.sizes.xs, fontWeight: '700' },
  method: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginTop: SPACING.xs },
  empty: { alignItems: 'center', marginTop: SPACING.xxl },
  emptyIcon: { fontSize: 48 },
  emptyText: { fontSize: FONTS.sizes.lg, color: COLORS.textSecondary, marginTop: SPACING.sm },
  emptySub: { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, marginTop: SPACING.xs },
});
