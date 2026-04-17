import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert,
  FlatList, Image, ActivityIndicator,
} from 'react-native';
import { sessionAPI, courseAPI, attendanceAPI } from '../../services/api';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function SessionScreen() {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [qrImage, setQrImage] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshTimer, setRefreshTimer] = useState(null);

  useEffect(() => {
    (async () => {
      const { data } = await courseAPI.getAll();
      setCourses(data.courses);
    })();
    return () => { if (refreshTimer) clearInterval(refreshTimer); };
  }, []);

  const startSession = async (courseId) => {
    setLoading(true);
    try {
      const { data } = await sessionAPI.create({ courseId });
      setActiveSession(data.session);
      setQrImage(data.session.qrCode);
      setSelectedCourse(courseId);

      // Auto-refresh QR every 25 seconds
      const timer = setInterval(async () => {
        try {
          const { data: refreshed } = await sessionAPI.refreshQR(data.session.id);
          setQrImage(refreshed.qrCode);
        } catch (err) {
          console.log('QR refresh error:', err.message);
        }
      }, 25000);
      setRefreshTimer(timer);

      // Poll attendees
      pollAttendees(data.session.id);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.error || 'Failed to start session');
    } finally {
      setLoading(false);
    }
  };

  const pollAttendees = (sessionId) => {
    const poll = setInterval(async () => {
      try {
        const { data } = await attendanceAPI.getSession(sessionId);
        setAttendees(data.records);
      } catch (err) { /* silent */ }
    }, 5000);
    // Store for cleanup
    return poll;
  };

  const endSession = async () => {
    if (!activeSession) return;
    Alert.alert('End Session', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End',
        style: 'destructive',
        onPress: async () => {
          try {
            await sessionAPI.end(activeSession.id);
            if (refreshTimer) clearInterval(refreshTimer);
            setActiveSession(null);
            setQrImage(null);
            setAttendees([]);
          } catch (err) {
            Alert.alert('Error', 'Failed to end session');
          }
        },
      },
    ]);
  };

  // ── Active Session View ────────────────────────────────
  if (activeSession) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Active Session</Text>
          <Text style={styles.subtitle}>Students scan the QR below</Text>
        </View>

        {qrImage && (
          <View style={styles.qrWrap}>
            <Image source={{ uri: qrImage }} style={styles.qrImage} />
            <Text style={styles.qrHint}>QR refreshes automatically every 25s</Text>
          </View>
        )}

        <View style={styles.attendeeHeader}>
          <Text style={styles.attendeeTitle}>Attendees ({attendees.length})</Text>
        </View>

        <FlatList
          data={attendees}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <View style={styles.attendeeRow}>
              <Text style={styles.attendeeName}>{item.student?.name}</Text>
              <Text style={styles.attendeeId}>{item.student?.studentId}</Text>
              <View style={[styles.methodBadge, {
                backgroundColor: item.verificationMethod === 'qr+face'
                  ? COLORS.success + '20' : COLORS.primary + '20',
              }]}>
                <Text style={styles.methodText}>{item.verificationMethod}</Text>
              </View>
            </View>
          )}
          contentContainerStyle={styles.attendeeList}
          ListEmptyComponent={
            <Text style={styles.noAttendees}>Waiting for students…</Text>
          }
        />

        <TouchableOpacity style={styles.endBtn} onPress={endSession}>
          <Text style={styles.endBtnText}>⏹ End Session</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Course Selection View ──────────────────────────────
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Start Session</Text>
        <Text style={styles.subtitle}>Select a course to begin</Text>
      </View>

      {loading && <ActivityIndicator size="large" color={COLORS.accent} style={{ marginTop: SPACING.xl }} />}

      <FlatList
        data={courses}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.courseCard}
            activeOpacity={0.7}
            onPress={() => startSession(item._id)}
          >
            <Text style={styles.courseCode}>{item.code}</Text>
            <Text style={styles.courseName}>{item.name}</Text>
            <Text style={styles.courseStudents}>👥 {item.students?.length || 0} students</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 60 },
  header: { paddingHorizontal: SPACING.lg, marginBottom: SPACING.md },
  title: { fontSize: FONTS.sizes.xxl, fontWeight: '700', color: COLORS.white },
  subtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary, marginTop: SPACING.xs },
  list: { paddingHorizontal: SPACING.lg },
  courseCard: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.md,
    padding: SPACING.lg, marginBottom: SPACING.sm, ...SHADOWS.small,
  },
  courseCode: { color: COLORS.accent, fontSize: FONTS.sizes.sm, fontWeight: '700' },
  courseName: { color: COLORS.text, fontSize: FONTS.sizes.lg, fontWeight: '600', marginTop: 4 },
  courseStudents: { color: COLORS.textMuted, fontSize: FONTS.sizes.sm, marginTop: SPACING.xs },
  qrWrap: {
    alignItems: 'center', marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.white, borderRadius: RADIUS.lg,
    padding: SPACING.lg, ...SHADOWS.medium,
  },
  qrImage: { width: 250, height: 250 },
  qrHint: { color: COLORS.textMuted, fontSize: FONTS.sizes.xs, marginTop: SPACING.sm },
  attendeeHeader: {
    paddingHorizontal: SPACING.lg, marginTop: SPACING.lg, marginBottom: SPACING.sm,
  },
  attendeeTitle: { color: COLORS.text, fontSize: FONTS.sizes.lg, fontWeight: '600' },
  attendeeList: { paddingHorizontal: SPACING.lg },
  attendeeRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.surface, borderRadius: RADIUS.sm,
    padding: SPACING.md, marginBottom: SPACING.xs,
  },
  attendeeName: { color: COLORS.text, fontSize: FONTS.sizes.md, flex: 1 },
  attendeeId: { color: COLORS.textMuted, fontSize: FONTS.sizes.sm, marginRight: SPACING.sm },
  methodBadge: { paddingHorizontal: SPACING.sm, paddingVertical: 2, borderRadius: RADIUS.sm },
  methodText: { fontSize: FONTS.sizes.xs, color: COLORS.text },
  noAttendees: {
    color: COLORS.textMuted, fontSize: FONTS.sizes.md,
    textAlign: 'center', marginTop: SPACING.lg,
  },
  endBtn: {
    marginHorizontal: SPACING.lg, marginVertical: SPACING.md,
    backgroundColor: COLORS.error, borderRadius: RADIUS.sm,
    padding: SPACING.md, alignItems: 'center',
  },
  endBtnText: { color: COLORS.white, fontSize: FONTS.sizes.lg, fontWeight: '700' },
});
