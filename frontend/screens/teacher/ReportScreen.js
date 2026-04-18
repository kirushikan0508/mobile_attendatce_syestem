import React, { useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TextInput, TouchableOpacity, ScrollView, Platform, Dimensions, Alert, Image } from 'react-native';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { COLORS as THEME_COLORS } from '../../constants/theme';

const { width } = Dimensions.get('window');

const COLORS = {
  ...THEME_COLORS,
  surface: '#f9f9f9',
  onSurface: '#1a1c1c',
  primary: '#00113a',
  onPrimary: '#ffffff',
  primaryContainer: '#002366',
  onPrimaryContainer: '#758dd5',
  secondary: '#775a19',
  secondaryFixedDim: '#e9c176',
  surfaceContainerLow: '#f3f3f3',
  surfaceContainerHigh: '#e8e8e8',
  surfaceContainerHighest: '#e2e2e2',
  surfaceContainerLowest: '#ffffff',
  outline: '#757682',
  outlineVariant: '#c5c6d2',
  onSurfaceVariant: '#444650',
  errorContainer: '#ffdad6',
  error: '#ba1a1a',
  slate500: '#64748b',
};

export default function ReportScreen() {
  const { showToast } = useToast();
  
  // States
  const [courseId, setCourseId] = useState('');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [totalSessions, setTotalSessions] = useState(0);
  const [reportCycle, setReportCycle] = useState('Monthly');

  const fetchReport = async () => {
    if (!courseId) {
      showToast('Please type a Course code in the Subject configuration.', 'error');
      return;
    }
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
    if (percentage >= 75) return '#166534'; // green-800
    if (percentage >= 50) return '#b45309'; // amber-700
    return '#991b1b'; // red-800
  };

  const renderFallback = (message) => {
    Alert.alert('Coming Soon', message);
  };

  // Calculate Average
  let averageAttendance = 0;
  if (reportData && reportData.length > 0) {
     const sum = reportData.reduce((acc, curr) => acc + curr.attendance_percentage, 0);
     averageAttendance = (sum / reportData.length).toFixed(1);
  }

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <TouchableOpacity style={styles.menuIconContainer}>
           <Text style={styles.menuIcon}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.brandTitle}>Attendance Registry</Text>
      </View>
      <View style={styles.headerRight}>
        <View style={styles.avatarContainer}>
          <Image 
            source={{uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCGmu4wRXiVkK6YSFc48Yz07jfdoX9w-TB_K2fK1jvY2hrlox9dT4KZi8_6L0uZkHnZOS5NPBONB4-xAo4Fn02F_wimy4n-WduNu0k5U80IPCU7KCj04r1RwpHMRsCNRCcjDJwkhlSNp9NZyeOAK_qN8ObbUDxpbV_CRi8wVMTCYZJ2jjt01kx6XwVWPjfcaku3GFXffEciqMnW3UktFu0HKsk5bDLB_fpR495iN1P7tbWoegFXZ-fUiKzaS0xi-cMGbh3Ai-9uFoI'}} 
            style={styles.avatar} 
          />
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Archival Header */}
        <View style={styles.archivalHeader}>
           <View style={styles.accentLine} />
           <View>
             <Text style={styles.facultyLabel}>INSTITUTIONAL ANALYTICS</Text>
             <Text style={styles.pageTitle}>Attendance Reports</Text>
           </View>
        </View>

        {/* Dynamic Dual Layout mimicking Bento Grids */}
        <View style={styles.gridContainer}>
          
          {/* ----- LEFT: Configuration ----- */}
          <View style={styles.configColumn}>
             
             {/* Main Config Card */}
             <View style={styles.glassCard}>
                <Text style={styles.cardSectionLabel}>CONFIGURATION</Text>
                
                <View style={styles.formGroup}>
                   <Text style={styles.inputLabel}>REPORT CYCLE</Text>
                   <View style={styles.cycleRow}>
                      {['Daily', 'Weekly', 'Monthly', 'Custom'].map(cycle => (
                         <TouchableOpacity 
                           key={cycle}
                           style={[styles.cycleBtn, reportCycle === cycle && styles.cycleBtnActive]}
                           onPress={() => setReportCycle(cycle)}
                         >
                           <Text style={[styles.cycleBtnText, reportCycle === cycle && styles.cycleBtnTextActive]}>{cycle}</Text>
                         </TouchableOpacity>
                      ))}
                   </View>
                </View>

                <View style={styles.formGroup}>
                   <Text style={styles.inputLabel}>SUBJECT / COURSE IDENTIFIER</Text>
                   <View style={styles.inputWrapper}>
                      <TextInput 
                         style={styles.input}
                         placeholder="e.g., CS101, ECO-402"
                         placeholderTextColor={COLORS.outline}
                         value={courseId}
                         onChangeText={setCourseId}
                         autoCapitalize="characters"
                      />
                   </View>
                </View>

             </View>

             {/* Export Card */}
             <View style={styles.glassCard}>
                <Text style={styles.cardSectionLabel}>EXPORT METADATA</Text>
                
                <View style={styles.exportRow}>
                   <TouchableOpacity style={styles.exportBox} onPress={() => renderFallback('PDF format exporting')}>
                      <Text style={styles.exportIconRed}>📄</Text>
                      <Text style={styles.exportLabel}>PDF</Text>
                   </TouchableOpacity>
                   <TouchableOpacity style={styles.exportBoxActive} onPress={() => renderFallback('Excel payload formatting')}>
                      <Text style={styles.exportIconGreen}>📊</Text>
                      <Text style={styles.exportLabel}>EXCEL</Text>
                   </TouchableOpacity>
                   <TouchableOpacity style={styles.exportBox} onPress={() => renderFallback('Raw CSV exporting')}>
                      <Text style={styles.exportIconBlue}>📉</Text>
                      <Text style={styles.exportLabel}>CSV</Text>
                   </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.generateButton} onPress={fetchReport} disabled={loading}>
                   {loading ? <ActivityIndicator color={COLORS.white} /> : (
                     <>
                        <Text style={styles.generateBtnIcon}>⚙️</Text>
                        <Text style={styles.generateBtnText}>GENERATE DETAILED REPORT</Text>
                     </>
                   )}
                </TouchableOpacity>
             </View>

          </View>


          {/* ----- RIGHT: Preview Section ----- */}
          <View style={styles.previewColumn}>
            
            <View style={styles.glassCardFull}>
               
               {/* Insight Pulse */}
               <View style={styles.pulseHeader}>
                  <View>
                     <Text style={styles.pulseTitle}>Attendance Pulse</Text>
                     <Text style={styles.pulseSub}>Snapshot for {courseId || 'Module'}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                     <Text style={styles.pulseAvg}>{averageAttendance}%</Text>
                     <Text style={styles.pulseAvgLabel}>AVERAGE ATTENDANCE</Text>
                  </View>
               </View>

               {/* Mock Visualizer */}
               <View style={styles.vizArea}>
                  {[82, 92, 98, 88, 90, 76].map((h, i) => (
                    <View key={i} style={styles.vizBarContainer}>
                       <View style={[styles.vizBar, { height: `${h}%`, backgroundColor: i===2 ? COLORS.secondaryFixedDim : 'rgba(0,17,58,0.1)' }]} />
                    </View>
                  ))}
               </View>
               <View style={styles.vizLabels}>
                  {['WK1', 'WK2', 'WK3', 'WK4', 'WK5', 'WK6'].map((lb, i) => (
                    <Text key={i} style={[styles.vizLabelTx, i===2 && { color: COLORS.secondary }]}>{lb}</Text>
                  ))}
               </View>

               {/* Render Data List in Archival Section visually */}
               <View style={styles.archivesSection}>
                 <Text style={styles.cardSectionLabel}>GENERATED ATTENDANCE RECORDS</Text>
                 
                 {!reportData && !loading && (
                    <View style={styles.emptyWrap}>
                      <Text style={styles.emptyText}>Await report generation request.</Text>
                    </View>
                 )}

                 {reportData && reportData.length === 0 && (
                    <View style={styles.emptyWrap}>
                      <Text style={styles.emptyText}>Not enough data acquired for this module.</Text>
                    </View>
                 )}

                 {reportData && reportData.length > 0 && (
                    <View style={styles.studentList}>
                       <Text style={styles.totalSessText}>Total Sessions Tracked: {totalSessions}</Text>
                       {reportData.map((item, idx) => (
                          <View key={idx} style={styles.studentCard}>
                             <View style={styles.studentCardLeft}>
                                <View style={styles.docIconBox}>
                                   <Text style={styles.docIcon}>👤</Text>
                                </View>
                                <View>
                                   <Text style={styles.studentName}>{item.name}</Text>
                                   <Text style={styles.studentMeta}>{item.student_id} • {item.attended}/{item.total_sessions} logged</Text>
                                </View>
                             </View>
                             <Text style={[styles.studentPerc, { color: getPercentageColor(item.attendance_percentage) }]}>
                               {item.attendance_percentage}%
                             </Text>
                          </View>
                       ))}
                    </View>
                 )}

               </View>
            </View>

          </View>
        </View>

      </ScrollView>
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
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuIconContainer: {
    padding: 8,
  },
  menuIcon: {
    fontSize: 20,
    color: '#1e3a8a',
  },
  brandTitle: {
    fontSize: 20,
    color: '#1e3a8a',
    fontStyle: 'italic',
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  avatarContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primaryContainer,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)'
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 60,
  },
  archivalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  accentLine: {
    width: 2,
    height: 40,
    backgroundColor: COLORS.secondary,
    marginRight: 16,
    marginTop: 6,
  },
  facultyLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: COLORS.onSurfaceVariant,
    marginBottom: 4,
  },
  pageTitle: {
    fontSize: 36,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  gridContainer: {
    flexDirection: width > 1024 ? 'row' : 'column',
    gap: 24,
  },
  configColumn: {
    flex: width > 1024 ? 5 : 1,
    gap: 24,
  },
  previewColumn: {
    flex: width > 1024 ? 7 : 1,
  },
  glassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(200, 200, 200, 0.3)',
    ...THEME_COLORS.SHADOWS?.small,
  },
  glassCardFull: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(200, 200, 200, 0.3)',
    flex: 1,
    ...THEME_COLORS.SHADOWS?.small,
  },
  cardSectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.secondary,
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.onSurfaceVariant,
    marginBottom: 10,
  },
  cycleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cycleBtn: {
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  cycleBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  cycleBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  cycleBtnTextActive: {
    color: '#fff',
  },
  inputWrapper: {
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(0,0,0,0.1)',
    paddingBottom: 8,
  },
  input: {
    fontSize: 14,
    color: COLORS.onSurface,
    padding: 0,
  },
  exportRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  exportBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
    padding: 16,
    borderRadius: 6,
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'transparent',
  },
  exportBoxActive: {
    flex: 1,
    borderWidth: 2,
    borderColor: COLORS.secondary,
    backgroundColor: 'rgba(233, 193, 118, 0.2)', // secondaryFixedDim alpha
    padding: 16,
    borderRadius: 6,
    alignItems: 'center',
    gap: 8,
  },
  exportIconRed: { fontSize: 20 },
  exportIconGreen: { fontSize: 20 },
  exportIconBlue: { fontSize: 20 },
  exportLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.onSurfaceVariant,
  },
  generateButton: {
    backgroundColor: COLORS.primaryContainer,
    borderRadius: 6,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  generateBtnIcon: { color: COLORS.onPrimary },
  generateBtnText: {
    color: COLORS.onPrimary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  pulseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  pulseTitle: {
    fontSize: 24,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  pulseSub: {
    fontSize: 13,
    color: COLORS.onSurfaceVariant,
    marginTop: 4,
  },
  pulseAvg: {
    fontSize: 32,
    fontStyle: 'italic',
    color: COLORS.secondary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  pulseAvgLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.onSurfaceVariant,
    letterSpacing: -0.5,
  },
  vizArea: {
    height: 160,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
    paddingBottom: 16,
  },
  vizBarContainer: {
    flex: 1,
    marginHorizontal: 4,
    height: '100%',
    justifyContent: 'flex-end',
  },
  vizBar: {
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    width: '100%',
  },
  vizLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 32,
  },
  vizLabelTx: {
    flex: 1,
    textAlign: 'center',
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.onSurfaceVariant,
    letterSpacing: 1,
  },
  archivesSection: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    padding: 24,
    flex: 1,
  },
  emptyWrap: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.onSurfaceVariant,
    fontStyle: 'italic',
    fontSize: 13,
  },
  studentList: {
    gap: 12,
  },
  totalSessText: {
    fontSize: 11,
    color: COLORS.onSurfaceVariant,
    marginBottom: 8,
    fontWeight: '700',
  },
  studentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: 'transparent',
  },
  studentCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  docIconBox: {
    backgroundColor: COLORS.surfaceContainerHigh,
    padding: 8,
    borderRadius: 6,
  },
  docIcon: {
    fontSize: 16,
  },
  studentName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.onSurface,
  },
  studentMeta: {
    fontSize: 10,
    color: COLORS.onSurfaceVariant,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  studentPerc: {
    fontSize: 18,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontWeight: '700',
  }
});
