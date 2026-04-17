import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, StyleSheet, RefreshControl,
} from 'react-native';
import { courseAPI, attendanceAPI, sessionAPI } from '../../services/api';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function CourseDetailScreen({ route }) {
  const { courseId } = route.params;
  const [course, setCourse] = useState(null);
  const [stats, setStats] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAll = async () => {
    try {
      const [courseRes, statsRes, sessionsRes] = await Promise.all([
        courseAPI.getOne(courseId),
        attendanceAPI.getStats(courseId),
        sessionAPI.getByCourse(courseId),
      ]);
      setCourse(courseRes.data.course);
      setStats(statsRes.data.stats);
      setSessions(sessionsRes.data.sessions);
    } catch (err) {
      console.log('CourseDetail fetch error:', err.message);
    }
  };

  useEffect(() => { fetchAll(); }, [courseId]);

  const onRefresh = async () => { setRefreshing(true); await fetchAll(); setRefreshing(false); };

  if (!course) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Loading…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.codeBadge}>
          <Text style={styles.codeText}>{course.code}</Text>
        </View>
        <Text style={styles.title}>{course.name}</Text>
        <Text style={styles.meta}>
          👥 {course.students?.length || 0} students · 📋 {sessions.length} sessions
        </Text>
      </View>

      <Text style={styles.sectionTitle}>📊 Student Attendance</Text>

      <FlatList
        data={stats}
        keyExtractor={(item) => item._id || item.studentId}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />
        }
        renderItem={({ item }) => (
          <View style={styles.statCard}>
            <View style={styles.statLeft}>
              <Text style={styles.statName}>{item.studentName}</Text>
              <Text style={styles.statId}>{item.studentId}</Text>
            </View>
            <View style={styles.statRight}>
              <Text style={[styles.statRate, {
                color: item.attendanceRate >= 75 ? COLORS.success
                  : item.attendanceRate >= 50 ? COLORS.warning : COLORS.error,
              }]}>
                {item.attendanceRate?.toFixed(0)}%
              </Text>
              <Text style={styles.statDetail}>
                {item.totalPresent}P / {item.totalLate}L / {item.totalAbsent}A
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No attendance data yet</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 60 },
  loading: { color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.xxl },
  header: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.lg },
  codeBadge: {
    backgroundColor: COLORS.accent + '30', paddingHorizontal: SPACING.sm,
    paddingVertical: 4, borderRadius: RADIUS.sm, alignSelf: 'flex-start',
  },
  codeText: { color: COLORS.accent, fontWeight: '700', fontSize: FONTS.sizes.sm },
  title: { fontSize: FONTS.sizes.xxl, fontWeight: '700', color: COLORS.white, marginTop: SPACING.sm },
  meta: { color: COLORS.textSecondary, marginTop: SPACING.xs },
  sectionTitle: {
    fontSize: FONTS.sizes.lg, fontWeight: '600', color: COLORS.text,
    paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm,
  },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: 100 },
  statCard: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.sm, ...SHADOWS.small,
  },
  statLeft: { flex: 1 },
  statRight: { alignItems: 'flex-end' },
  statName: { color: COLORS.text, fontSize: FONTS.sizes.md, fontWeight: '600' },
  statId: { color: COLORS.textMuted, fontSize: FONTS.sizes.sm, marginTop: 2 },
  statRate: { fontSize: FONTS.sizes.xl, fontWeight: '700' },
  statDetail: { color: COLORS.textMuted, fontSize: FONTS.sizes.xs, marginTop: 2 },
  emptyText: { color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.xl },
});
