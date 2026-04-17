import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, RefreshControl,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { courseAPI } from '../../services/api';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function StudentDashboard() {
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
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.codeBadge}>
          <Text style={styles.codeText}>{item.code}</Text>
        </View>
        <Text style={styles.cardTitle}>{item.name}</Text>
      </View>
      {item.teacher && (
        <Text style={styles.cardSub}>👩‍🏫 {item.teacher.name}</Text>
      )}
      {item.schedule?.day && (
        <Text style={styles.cardSub}>
          📅 {item.schedule.day} · {item.schedule.startTime} – {item.schedule.endTime}
        </Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0]} 👋</Text>
        <Text style={styles.subtitle}>Your enrolled courses</Text>
      </View>

      {/* Quick stats */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: COLORS.primary + '20' }]}>
          <Text style={[styles.statNum, { color: COLORS.primaryLight }]}>{courses.length}</Text>
          <Text style={styles.statLabel}>Courses</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: COLORS.success + '20' }]}>
          <Text style={[styles.statNum, { color: COLORS.success }]}>—</Text>
          <Text style={styles.statLabel}>Attended</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: COLORS.accent + '20' }]}>
          <Text style={[styles.statNum, { color: COLORS.accent }]}>—</Text>
          <Text style={styles.statLabel}>Streak</Text>
        </View>
      </View>

      <FlatList
        data={courses}
        keyExtractor={(item) => item._id}
        renderItem={renderCourse}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📚</Text>
            <Text style={styles.emptyText}>No courses yet</Text>
            <Text style={styles.emptySub}>Ask your teacher to enroll you</Text>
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
    padding: SPACING.md, marginBottom: SPACING.sm, ...SHADOWS.small,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.xs },
  codeBadge: {
    backgroundColor: COLORS.primary + '30', paddingHorizontal: SPACING.sm,
    paddingVertical: 2, borderRadius: RADIUS.sm, marginRight: SPACING.sm,
  },
  codeText: { color: COLORS.primaryLight, fontSize: FONTS.sizes.sm, fontWeight: '700' },
  cardTitle: { fontSize: FONTS.sizes.lg, fontWeight: '600', color: COLORS.text, flex: 1 },
  cardSub: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, marginTop: 4 },
  empty: { alignItems: 'center', marginTop: SPACING.xxl },
  emptyIcon: { fontSize: 48 },
  emptyText: { fontSize: FONTS.sizes.lg, color: COLORS.textSecondary, marginTop: SPACING.sm },
  emptySub: { fontSize: FONTS.sizes.sm, color: COLORS.textMuted, marginTop: SPACING.xs },
});
