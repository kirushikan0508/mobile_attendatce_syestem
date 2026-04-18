import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView, Image, Platform, Dimensions, Alert } from 'react-native';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { COLORS as THEME_COLORS } from '../../constants/theme';

const { width } = Dimensions.get('window');

const COLORS = {
  ...THEME_COLORS,
  surface: '#f9f9f9',
  onSurface: '#1a1c1c',
  primary: '#00113a',
  primaryContainer: '#002366',
  onPrimary: '#ffffff',
  secondary: '#775a19',
  secondaryFixedDim: '#e9c176',
  surfaceContainerLow: '#f3f3f3',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerHigh: '#e8e8e8',
  outlineVariant: '#c5c6d2',
  onSurfaceVariant: '#444650',
  errorContainer: '#ffdad6',
  error: '#93000a',
  slate400: '#94a3b8',
  slate500: '#64748b',
  emerald50: '#ecfdf5',
  emerald700: '#047857',
  amber50: '#fffbeb',
  amber700: '#b45309',
};

export default function AttendanceListScreen({ route, navigation }) {
  const { session_id, course_id } = route.params;
  const { showToast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [isEnding, setIsEnding] = useState(false);
  const [attendance, setAttendance] = useState([]);
  const [filterState, setFilterState] = useState('All'); // All, Verified, Pending

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/attendance/session/${session_id}`);
      setAttendance(response.data.records);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [session_id]);

  const handleEndSession = async () => {
    Alert.alert(
      "End Session",
      "Are you sure you want to end this live session?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "End Session", 
          style: "destructive",
          onPress: async () => {
             setIsEnding(true);
             try {
                await api.post(`/sessions/${session_id}/end`);
                showToast('Session ended successfully.', 'success');
                navigation.goBack();
             } catch (err) {
                showToast('Failed to end session.', 'error');
                setIsEnding(false);
             }
          }
        }
      ]
    );
  };

  if (loading) {
    return <View style={[styles.container, {justifyContent:'center'}]}><ActivityIndicator size="large" color={COLORS.primary}/></View>;
  }

  // Visual Bounds for Progress Bar Match (150 capacity assumption)
  const maxCapacity = 150;
  const presentCount = attendance.length;
  let fillPercentage = Math.round((presentCount / maxCapacity) * 100);
  if (fillPercentage > 100) fillPercentage = 100;

  return (
    <View style={styles.container}>
      
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
           <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.iconTxt}>←</Text>
           </TouchableOpacity>
           <Text style={styles.brandTitle}>Sabaragamuwa Attendance</Text>
        </View>
        <View style={styles.headerRight}>
           <TouchableOpacity style={styles.iconBtn} onPress={fetchAttendance}>
              <Text style={styles.iconTxt}>↻</Text>
           </TouchableOpacity>
           <TouchableOpacity style={styles.endBtn} onPress={handleEndSession} disabled={isEnding}>
              {isEnding ? <ActivityIndicator size="small" color={COLORS.error} /> : <Text style={styles.endBtnText}>END SESSION</Text>}
           </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Active Session Header Section */}
        <View style={styles.activeHeaderArea}>
           <View style={styles.accentLine} />
           <View>
             <Text style={styles.labelCaps}>ACTIVE LECTURE SESSION</Text>
             <Text style={styles.pageTitle}>{course_id || 'Module'}: Info Stream</Text>
           </View>
        </View>

        {/* Bento Top: Session Bounds & Summary */}
        <View style={styles.bentoTop}>
            
            <View style={styles.sessionDetailsCard}>
               <View style={styles.detailsRow}>
                  <View>
                     <Text style={styles.hintLabel}>TRACKING MODE</Text>
                     <Text style={styles.mainDetailTxt}>Live Stream</Text>
                  </View>
                  <View style={styles.dividerV} />
                  <View>
                     <Text style={styles.hintLabel}>TARGET LOCALE</Text>
                     <Text style={styles.subDetailTxt}>SGU Faculty Module</Text>
                  </View>
               </View>

               <View style={styles.scheduleRow}>
                  <Text style={styles.scheduleIcon}>⏰</Text>
                  <Text style={styles.scheduleTxt}>Active Anchor Lock Enforced</Text>
               </View>
            </View>

            <View style={styles.summaryCard}>
               <View style={styles.ringGraphic}>
                  <View style={[styles.ringFill, { transform: [{ rotate: '45deg' }] }]} />
                  <View style={styles.ringInner}>
                     <Text style={styles.ringPercentage}>{fillPercentage}%</Text>
                  </View>
               </View>
               <View style={styles.summaryStats}>
                 <Text style={styles.summaryBigTxt}>{presentCount} / {maxCapacity}</Text>
                 <Text style={styles.summarySubTxt}>STUDENTS PRESENT</Text>
               </View>
            </View>

        </View>

        {/* Live Roll Call Section */}
        <View style={styles.rollCallArea}>
           <View style={styles.rollCallHeader}>
              <View>
                 <Text style={styles.rcTitle}>Live Roll Call</Text>
                 <Text style={styles.rcSub}>Real-time verification stream from multiple points</Text>
              </View>
              <View style={styles.filterBox}>
                 {['All', 'Verified', 'Pending'].map(f => (
                    <TouchableOpacity 
                       key={f} 
                       style={[styles.filterBtn, filterState === f && styles.filterBtnActive]}
                       onPress={() => setFilterState(f)}
                    >
                       <Text style={[styles.filterBtnTxt, filterState === f && styles.filterBtnTxtActive]}>{f}</Text>
                    </TouchableOpacity>
                 ))}
              </View>
           </View>

           <View style={styles.studentList}>
             {attendance.length === 0 ? (
                <View style={styles.emptyView}>
                   <Text style={styles.emptyTxt}>No verifications captured yet.</Text>
                </View>
             ) : attendance.map((item, index) => {
                const nameStr = item.student_id?.name || 'Unknown User';
                const idStr = item.student_id?.student_id || 'ID N/A';
                const timeStr = new Date(item.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                
                return (
                  <View key={index} style={styles.studentRow}>
                     <View style={styles.rowLeft}>
                        <View style={styles.stAvatarBox}>
                           <Image 
                              source={{uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(nameStr)}&background=random`}} 
                              style={styles.stAvatar} 
                           />
                        </View>
                        <View>
                           <Text style={styles.stName}>{nameStr}</Text>
                           <Text style={styles.stId}>ID: {idStr}</Text>
                        </View>
                     </View>
                     <View style={styles.rowRight}>
                        <View style={styles.timestampBox}>
                           <Text style={styles.stTime}>{timeStr}</Text>
                           <Text style={styles.stTimeLbl}>ENTRY TIMESTAMP</Text>
                        </View>
                        <View style={styles.verifyBox}>
                           <Text style={styles.verifyIcons}>📍 👤</Text>
                           <View style={styles.verifiedBadge}>
                              <Text style={styles.verifiedBadgeTxt}>VERIFIED</Text>
                           </View>
                        </View>
                     </View>
                  </View>
                )
             })}
             
             {attendance.length > 0 && (
                <View style={styles.listFooter}>
                   <Text style={styles.viewAllTxt}>VIEW ALL {attendance.length} ATTENDANCES</Text>
                </View>
             )}
           </View>
        </View>

        {/* Insights Bento Grid */}
        <View style={styles.bentoBottom}>
           
           <View style={styles.insightBox}>
              <Text style={styles.insightIcon}>📈</Text>
              <View>
                 <Text style={styles.insightVal}>High</Text>
                 <Text style={styles.insightLbl}>ATTENDANCE TREND</Text>
              </View>
           </View>

           <View style={styles.insightBox}>
              <Text style={styles.insightIcon}>🗺️</Text>
              <View>
                 <Text style={styles.insightVal}>Active</Text>
                 <Text style={styles.insightLbl}>GEOFENCE STATUS</Text>
              </View>
           </View>

           <View style={styles.insightBox}>
              <Text style={styles.insightIcon}>👥</Text>
              <View>
                 <Text style={styles.insightVal}>{maxCapacity} Max</Text>
                 <Text style={styles.insightLbl}>CAPACITY</Text>
              </View>
           </View>
           
           <View style={styles.insightBox}>
              <Text style={styles.insightIcon}>✅</Text>
              <View>
                 <Text style={styles.insightVal}>98%</Text>
                 <Text style={styles.insightLbl}>VERIFICATION RATE</Text>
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
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,17,58,0.05)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBtn: {
    padding: 8,
    borderRadius: 8,
  },
  iconTxt: {
    fontSize: 22,
    color: COLORS.primary,
  },
  brandTitle: {
    fontSize: 20,
    color: '#1e3a8a',
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  endBtn: {
    backgroundColor: COLORS.errorContainer,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  endBtnText: {
    color: COLORS.error,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 60,
  },
  activeHeaderArea: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  accentLine: {
    width: 4,
    height: 48,
    backgroundColor: COLORS.secondary,
    marginRight: 16,
    marginTop: 4,
  },
  labelCaps: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.secondary,
    marginBottom: 4,
  },
  pageTitle: {
    fontSize: 32,
    fontStyle: 'italic',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  bentoTop: {
    flexDirection: width > 768 ? 'row' : 'column',
    gap: 24,
    marginBottom: 40,
  },
  sessionDetailsCard: {
    flex: 2,
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 32,
    borderRadius: 16,
    justifyContent: 'space-between',
    ...THEME_COLORS.SHADOWS?.small,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginBottom: 24,
  },
  hintLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.slate400,
    marginBottom: 4,
  },
  mainDetailTxt: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
  },
  subDetailTxt: {
    fontSize: 20,
    color: COLORS.onSurfaceVariant,
  },
  dividerV: {
    width: 1,
    height: 32,
    backgroundColor: COLORS.surfaceContainerHigh,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scheduleIcon: {
    fontSize: 16,
  },
  scheduleTxt: {
    fontSize: 14,
    fontWeight: '600',
    fontStyle: 'italic',
    color: COLORS.secondary,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.primary,
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...THEME_COLORS.SHADOWS?.medium,
  },
  ringGraphic: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 6,
    borderColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    position: 'relative',
  },
  ringFill: {
    position: 'absolute',
    borderWidth: 6,
    borderColor: COLORS.secondaryFixedDim,
    width: 96,
    height: 96,
    borderRadius: 48,
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
  },
  ringInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringPercentage: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.onPrimary,
  },
  summaryStats: {
    alignItems: 'center',
  },
  summaryBigTxt: {
    fontSize: 28,
    fontStyle: 'italic',
    color: COLORS.onPrimary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  summarySubTxt: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  rollCallArea: {
    marginBottom: 40,
  },
  rollCallHeader: {
    flexDirection: width > 768 ? 'row' : 'column',
    justifyContent: 'space-between',
    alignItems: width > 768 ? 'flex-end' : 'flex-start',
    gap: 16,
    marginBottom: 24,
  },
  rcTitle: {
    fontSize: 24,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    marginBottom: 4,
  },
  rcSub: {
    fontSize: 13,
    color: COLORS.slate500,
  },
  filterBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceContainer,
    padding: 4,
    borderRadius: 8,
  },
  filterBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
  },
  filterBtnActive: {
    backgroundColor: COLORS.primary,
  },
  filterBtnTxt: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.onSurfaceVariant,
  },
  filterBtnTxtActive: {
    color: COLORS.onPrimary,
  },
  studentList: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 16,
    overflow: 'hidden',
  },
  emptyView: {
    padding: 40,
    alignItems: 'center',
  },
  emptyTxt: {
    color: COLORS.slate500,
    fontStyle: 'italic',
  },
  studentRow: {
    flexDirection: width > 768 ? 'row' : 'column',
    justifyContent: 'space-between',
    alignItems: width > 768 ? 'center' : 'stretch',
    padding: 20,
    backgroundColor: COLORS.surfaceContainerLowest,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    gap: 16,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  stAvatarBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surfaceContainerHigh,
    overflow: 'hidden',
  },
  stAvatar: {
    width: '100%',
    height: '100%',
  },
  stName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  stId: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.slate400,
    marginTop: 4,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    justifyContent: width > 768 ? 'flex-end' : 'space-between',
  },
  timestampBox: {
    alignItems: 'flex-end',
  },
  stTime: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
  },
  stTimeLbl: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.slate400,
    marginTop: 2,
  },
  verifyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  verifyIcons: {
    fontSize: 16,
  },
  verifiedBadge: {
    backgroundColor: COLORS.emerald50,
    borderWidth: 1,
    borderColor: 'rgba(4, 120, 87, 0.2)', // emerald700 with opacity
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  verifiedBadgeTxt: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.emerald700,
  },
  listFooter: {
    padding: 24,
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLowest,
  },
  viewAllTxt: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.secondary,
    textDecorationLine: 'underline',
  },
  bentoBottom: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
  insightBox: {
    flex: 1,
    minWidth: 120,
    backgroundColor: COLORS.surfaceContainerHigh,
    padding: 24,
    borderRadius: 16,
    height: 140,
    justifyContent: 'space-between',
  },
  insightIcon: {
    fontSize: 24,
    color: COLORS.secondary,
  },
  insightVal: {
    fontSize: 24,
    fontStyle: 'italic',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  insightLbl: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.slate500,
    marginTop: 4,
  }
});
