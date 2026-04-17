import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import api from '../../services/api';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function AttendanceListScreen({ route, navigation }) {
  const { session_id, course_id } = route.params;
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const response = await api.get(`/attendance/session/${session_id}`);
        setAttendance(response.data.records);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    })();
  }, [session_id]);

  if (loading) {
    return <View style={[styles.container, {justifyContent:'center'}]}><ActivityIndicator size="large" color={COLORS.primary}/></View>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backTxt}>← Back</Text>
         </TouchableOpacity>
         <View style={{ flex: 1 }}>
            <Text style={styles.title}>{course_id}</Text>
            <Text style={styles.subtitle}>ID: {session_id}</Text>
         </View>
      </View>
      
      <View style={styles.summaryBox}>
        <Text style={styles.summaryText}>Total Audited: {attendance.length} Students</Text>
      </View>

      <FlatList
        data={attendance}
        keyExtractor={(item) => item.attendance_id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
             <Text style={styles.emptyText}>No students have logged into this session yet.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View>
              <Text style={styles.name}>{item.student_id?.name || 'Unknown'}</Text>
              <Text style={styles.studentId}>{item.student_id?.student_id || 'ID N/A'}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
               <Text style={styles.time}>{new Date(item.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</Text>
               <View style={styles.badge}><Text style={styles.badgeText}>PRESENT</Text></View>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingTop: 60, paddingBottom: SPACING.md, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backBtn: { paddingRight: SPACING.md },
  backTxt: { color: COLORS.primary, fontWeight: '700', fontSize: FONTS.sizes.md },
  title: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: FONTS.sizes.xs, color: COLORS.textSecondary },
  
  summaryBox: { backgroundColor: 'rgba(26, 115, 232, 0.1)', margin: SPACING.lg, padding: SPACING.md, borderRadius: RADIUS.md },
  summaryText: { color: COLORS.primary, fontWeight: 'bold', textAlign: 'center', fontSize: FONTS.sizes.md },
  
  list: { paddingHorizontal: SPACING.lg, paddingBottom: 50 },
  card: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.white, padding: SPACING.md, borderRadius: RADIUS.md, marginBottom: SPACING.sm, ...SHADOWS.small, borderWidth: 1, borderColor: COLORS.border
  },
  name: { color: COLORS.text, fontSize: FONTS.sizes.md, fontWeight: '700' },
  studentId: { color: COLORS.textSecondary, fontSize: FONTS.sizes.xs, marginTop: 4 },
  time: { color: COLORS.textSecondary, fontSize: FONTS.sizes.sm, fontWeight: '600' },
  badge: { backgroundColor: 'rgba(52, 199, 89, 0.15)', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginTop: 4 },
  badgeText: { color: COLORS.success, fontSize: 10, fontWeight: '800' },
  
  emptyWrap: { marginVertical: 40, alignItems: 'center' },
  emptyText: { color: COLORS.textMuted }
});
