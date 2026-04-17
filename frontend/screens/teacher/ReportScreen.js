import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TextInput, TouchableOpacity } from 'react-native';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function ReportScreen() {
  const { showToast } = useToast();
  const [courseId, setCourseId] = useState('');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [totalSessions, setTotalSessions] = useState(0);

  const fetchReport = async () => {
    if (!courseId) return;
    setLoading(true);
    try {
      const response = await api.get(`/attendance/report/${courseId.toUpperCase()}`);
      setReportData(response.data.report);
      setTotalSessions(response.data.total_sessions);
    } catch (error) {
      showToast('Failed to retrieve report. Ensure course ID is valid.', 'error');
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  const getPercentageColor = (percentage) => {
    if (percentage >= 75) return COLORS.success;
    if (percentage >= 50) return COLORS.warning;
    return COLORS.error;
  };

  return (
    <View style={styles.container}>
       <View style={styles.header}>
         <Text style={styles.title}>Audits & Reports</Text>
         <Text style={styles.subtitle}>Input a course flag to fetch aggregate statistics.</Text>
      </View>

      <View style={styles.searchBox}>
        <TextInput 
          style={styles.input}
          placeholder="e.g. CS101"
          placeholderTextColor={COLORS.textMuted}
          autoCapitalize="characters"
          value={courseId}
          onChangeText={setCourseId}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={fetchReport} disabled={loading}>
           {loading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.searchBtnText}>Generate</Text>}
        </TouchableOpacity>
      </View>

      {reportData && (
        <View style={{ flex: 1 }}>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>Course: {courseId.toUpperCase()}</Text>
            <Text style={styles.metaText}>Total Sessions Tracked: {totalSessions}</Text>
          </View>
          
          <FlatList
            data={reportData}
            keyExtractor={(item) => item.student_id}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
               <View style={styles.emptyWrap}>
                 <Text style={styles.emptyText}>Not enough data acquired for this course.</Text>
               </View>
            }
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardLeft}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.studentId}>{item.student_id} • {item.attended}/{item.total_sessions} logged</Text>
                </View>
                <Text style={[styles.percentage, { color: getPercentageColor(item.attendance_percentage) }]}>
                  {item.attendance_percentage}%
                </Text>
              </View>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  header: { paddingHorizontal: SPACING.xl, paddingTop: 60, paddingBottom: SPACING.lg, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  title: { fontSize: FONTS.sizes.xxl, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  subtitle: { fontSize: FONTS.sizes.md, color: COLORS.textSecondary },
  
  searchBox: { flexDirection: 'row', paddingHorizontal: SPACING.lg, marginTop: SPACING.lg, marginBottom: SPACING.md, gap: SPACING.sm },
  input: { flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, borderWidth: 1, borderColor: COLORS.border, fontSize: FONTS.sizes.md, color: COLORS.text },
  searchBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.lg, justifyContent: 'center', borderRadius: RADIUS.md },
  searchBtnText: { color: COLORS.white, fontWeight: 'bold' },

  metaRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm },
  metaText: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, fontWeight: '700' },
  
  list: { paddingHorizontal: SPACING.lg, paddingBottom: 50 },
  card: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.white, padding: SPACING.md, borderRadius: RADIUS.md, marginBottom: SPACING.sm, ...SHADOWS.small, borderWidth: 1, borderColor: COLORS.border
  },
  cardLeft: { flex: 1 },
  name: { color: COLORS.text, fontSize: FONTS.sizes.md, fontWeight: '700' },
  studentId: { color: COLORS.textSecondary, fontSize: FONTS.sizes.xs, marginTop: 4 },
  percentage: { fontSize: FONTS.sizes.xl, fontWeight: '800' },
  
  emptyWrap: { alignItems: 'center', marginTop: SPACING.xl },
  emptyText: { color: COLORS.textMuted }
});
