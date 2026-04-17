import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, RefreshControl, Alert,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { courseAPI } from '../../services/api';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function TeacherDashboard({ navigation }) {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCourses = async () => {
    try {
      const { data } = await courseAPI.getAll();
      setCourses(data.courses);
    } catch (err) {
      console.log('Fetch courses error:', err.message);
    }
  };

  useEffect(() => { fetchCourses(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCourses();
    setRefreshing(false);
  };

  const renderCourse = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('CourseDetail', { courseId: item._id })}
    >
      <View style={styles.cardTop}>
        <View style={styles.codeBadge}>
          <Text style={styles.codeText}>{item.code}</Text>
        </View>
        <Text style={styles.studentCount}>
          👥 {item.students?.length || 0} students
        </Text>
      </View>
      <Text style={styles.cardTitle}>{item.name}</Text>
      {item.schedule?.day && (
        <Text style={styles.cardSub}>
          📅 {item.schedule.day} · {item.schedule.startTime} – {item.schedule.endTime}
        </Text>
      )}
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionText}>📋 Start Session</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtnOutline}>
          <Text style={styles.actionTextOutline}>📊 Stats</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0]} 👋</Text>
        <Text style={styles.subtitle}>Manage your courses</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: COLORS.accent + '20' }]}>
          <Text style={[styles.statNum, { color: COLORS.accent }]}>{courses.length}</Text>
          <Text style={styles.statLabel}>Courses</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: COLORS.success + '20' }]}>
          <Text style={[styles.statNum, { color: COLORS.success }]}>—</Text>
          <Text style={styles.statLabel}>Sessions Today</Text>
        </View>
      </View>

      <FlatList
        data={courses}
        keyExtractor={(item) => item._id}
        renderItem={renderCourse}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📝</Text>
            <Text style={styles.emptyText}>No courses created yet</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 60 },
  header: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  greeting: { fontSize: FONTS.sizes.xxl, fontWeight: '700', color: COLORS.white },
  subtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, marginTop: SPACING.xs },
  statsRow: {
    flexDirection: 'row', paddingHorizontal: SPACING.lg,
    gap: SPACING.sm, marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1, padding: SPACING.md, borderRadius: RADIUS.md, alignItems: 'center',
  },
  statNum: { fontSize: FONTS.sizes.xl, fontWeight: '700' },
  statLabel: { fontSize: FONTS.sizes.xs, color: COLORS.textMuted, marginTop: 2 },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: 100 },
  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.md, ...SHADOWS.small,
  },
  cardTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: SPACING.xs,
  },
  codeBadge: {
    backgroundColor: COLORS.accent + '30', paddingHorizontal: SPACING.sm,
    paddingVertical: 2, borderRadius: RADIUS.sm,
  },
  codeText: { color: COLORS.accent, fontSize: FONTS.sizes.sm, fontWeight: '700' },
  studentCount: { color: COLORS.textMuted, fontSize: FONTS.sizes.sm },
  cardTitle: { fontSize: FONTS.sizes.lg, fontWeight: '600', color: COLORS.text },
  cardSub: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 4 },
  cardActions: {
    flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md,
  },
  actionBtn: {
    flex: 1, backgroundColor: COLORS.accent, borderRadius: RADIUS.sm,
    paddingVertical: SPACING.sm, alignItems: 'center',
  },
  actionText: { color: COLORS.white, fontWeight: '600', fontSize: FONTS.sizes.sm },
  actionBtnOutline: {
    flex: 1, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: RADIUS.sm, paddingVertical: SPACING.sm, alignItems: 'center',
  },
  actionTextOutline: { color: COLORS.textSecondary, fontWeight: '600', fontSize: FONTS.sizes.sm },
  empty: { alignItems: 'center', marginTop: SPACING.xxl },
  emptyIcon: { fontSize: 48 },
  emptyText: { fontSize: FONTS.sizes.lg, color: COLORS.textSecondary, marginTop: SPACING.sm },
});
