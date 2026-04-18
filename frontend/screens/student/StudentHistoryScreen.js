import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator, TextInput, TouchableOpacity, ScrollView, Platform, Dimensions, Alert, Image } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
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
  onSecondary: '#ffffff',
  surfaceContainerLow: '#f3f3f3',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerHigh: '#e8e8e8',
  surfaceContainerHighest: '#e2e2e2',
  outline: '#757682',
  outlineVariant: '#c5c6d2',
  onSurfaceVariant: '#444650',
  emerald50: '#ecfdf5',
  emerald700: '#047857',
  rose50: '#fff1f2',
  rose700: '#be123c',
  primaryFixed: '#dbe1ff',
  onPrimaryFixedVariant: '#2a4386',
};

export default function StudentHistoryScreen() {
  const { user } = useAuth();
  const { showToast } = useToast();
  
  // Data State
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModule, setFilterModule] = useState('All Modules');
  const [filterStatus, setFilterStatus] = useState('All Records');

  const fetchHistory = async () => {
    try {
      const response = await api.get(`/attendance/my-history`);
      const records = response.data.records || [];
      setHistory(records);
      setFilteredHistory(records);
    } catch (err) {
      showToast('Failed to load history', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    filterData();
  }, [searchQuery, filterModule, filterStatus, history]);

  const filterData = () => {
    let updated = [...history];

    if (searchQuery) {
      updated = updated.filter(item => 
        (item.session_id?.course_id || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.session_id?.lecturer_id?.name || '').toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterModule !== 'All Modules') {
      updated = updated.filter(item => item.session_id?.course_id === filterModule);
    }

    if (filterStatus !== 'All Records') {
      updated = updated.filter(item => item.status === filterStatus.toLowerCase());
    }

    setFilteredHistory(updated);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchHistory();
    setRefreshing(false);
  };

  // Stats Calculations
  const totalPresent = history.filter(h => h.status === 'present').length;
  const recordedAbsence = Math.max(0, 10 - totalPresent); // Mocking some fixed sessions for UI visuals
  const complianceRate = history.length > 0 ? Math.round((totalPresent / history.length) * 100) : 0;
  const scholarStanding = complianceRate >= 80 ? 'Distinguished' : complianceRate >= 60 ? 'Commendable' : 'Developing';

  const renderFallback = (feature) => {
    Alert.alert('Action Restricted', `The ${feature} capability is currently locked for this semester.`);
  };

  if (loading) {
    return <View style={[styles.container, {justifyContent:'center'}]}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <Text style={styles.backIcon}>☰</Text>
        <Text style={styles.brandTitle}>Academic Curator</Text>
      </View>
      <View style={styles.headerRight}>
        <View style={styles.avatarContainer}>
          <Image 
            source={{uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAar4AijaE1HOWyBYMrATtRSSc17smhCtrFJjJ79XShj9Qjqn6Y-PoDyv07guaL7f1EcHVzfezHpvj4KpUQDksSu17hXIXDQ5tlScBEfP0xrd426mgp9LySW2R4_rflRsh-SrpsNAIE79bP7RYjcw27R2KIclGYtj_lXiD-S6lBrJGNvNW1U9iqvVkUd6vQp3FgbkgcX0kHCnq9lwMVd8XOaJtGDonAFo7rW1QYegKcDQ7nFpR7-RZFXkH-qf8uq0rcqioHn8vLIg4'}} 
            style={styles.avatar} 
          />
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        
        {/* Archival Header Section */}
        <View style={styles.archivalHeader}>
           <View style={styles.accentLine} />
           <View>
             <Text style={styles.summaryLabel}>CURRENT SEMESTER SUMMARY</Text>
             <Text style={styles.pageTitle}>Academic Excellence in Focus</Text>
           </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
           <View style={[styles.statCard, styles.statCardBlue]}>
              <Text style={styles.statHint}>TOTAL PRESENT</Text>
              <Text style={styles.statValue}>{totalPresent} Sessions</Text>
           </View>
           <View style={styles.statCardLow}>
              <Text style={styles.statHint}>RECORDED ABSENCE</Text>
              <Text style={[styles.statValue, {color: COLORS.secondary}]}>0{recordedAbsence} Sessions</Text>
           </View>
           <View style={[styles.statCard, styles.statCardGold]}>
              <Text style={styles.statHint}>COMPLIANCE RATE</Text>
              <Text style={styles.statValue}>{complianceRate}% Status</Text>
           </View>
           <View style={styles.statCardPrimary}>
              <Text style={styles.statHintLight}>SCHOLAR STANDING</Text>
              <Text style={styles.statValueLight}>{scholarStanding}</Text>
           </View>
        </View>

        {/* Search & Filter Section */}
        <View style={styles.controlBox}>
           <View style={styles.searchWrapper}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput 
                 style={styles.searchInput}
                 placeholder="Search Academic Records..."
                 placeholderTextColor={COLORS.outline}
                 value={searchQuery}
                 onChangeText={setSearchQuery}
              />
           </View>

           <View style={styles.filterGrid}>
              <View style={styles.dropdownWrap}>
                 <Text style={styles.dropLabel}>ACADEMIC MODULE</Text>
                 <TouchableOpacity style={styles.dropBtn} onPress={() => renderFallback('Module filtering')}>
                    <Text style={styles.dropText}>{filterModule}</Text>
                 </TouchableOpacity>
              </View>
              <View style={styles.dropdownWrap}>
                 <Text style={styles.dropLabel}>ACADEMIC PERIOD</Text>
                 <TouchableOpacity style={styles.dropBtn} onPress={() => renderFallback('Period selection')}>
                    <Text style={styles.dropText}>Oct 2023</Text>
                 </TouchableOpacity>
              </View>
              <View style={styles.dropdownWrap}>
                 <Text style={styles.dropLabel}>ATTENDANCE STATUS</Text>
                 <TouchableOpacity style={styles.dropBtn} onPress={() => renderFallback('Status filtering')}>
                    <Text style={styles.dropText}>{filterStatus}</Text>
                 </TouchableOpacity>
              </View>
           </View>
        </View>

        {/* Records List */}
        <View style={styles.recordsList}>
           {filteredHistory.length === 0 ? (
             <View style={styles.emptyWrap}>
                <Text style={styles.emptyTxt}>No academic records found for this criteria.</Text>
             </View>
           ) : filteredHistory.map((item, idx) => {
              const dt = new Date(item.date);
              const month = dt.toLocaleString('en-US', { month: 'short' }).toUpperCase();
              const day = dt.getDate();
              const course = item.session_id?.course_id || 'Unknown Module';
              const lecturer = item.session_id?.lecturer_id?.name || 'Prof. Saman Kumara'; // Default to mock if missing
              const timeRange = `${new Date(item.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - ${new Date(new Date(item.date).getTime() + 7200000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`; // 2hr block mock
              
              return (
                <View key={idx} style={styles.recordCard}>
                   <View style={styles.cardMain}>
                      <View style={styles.dateBlock}>
                         <Text style={styles.dateMonth}>{month}</Text>
                         <Text style={styles.dateDay}>{day}</Text>
                      </View>
                      
                      <View style={styles.cardContent}>
                         <View style={styles.moduleRow}>
                            <Text style={styles.courseTitle}>{course}</Text>
                            <View style={styles.codeBadge}>
                               <Text style={styles.codeText}>SCS 3201</Text>
                            </View>
                         </View>
                         
                         <Text style={styles.profText}>👤 {lecturer}</Text>
                         
                         <View style={styles.metaRow}>
                            <View style={styles.metaItem}>
                               <Text style={styles.metaIcon}>🕒</Text>
                               <Text style={styles.metaLabel}>{timeRange}</Text>
                            </View>
                            <View style={styles.metaItem}>
                               <Text style={styles.metaIcon}>📍</Text>
                               <Text style={styles.metaLabel}>Hall 04, East Wing</Text>
                            </View>
                         </View>
                      </View>
                   </View>

                   <View style={[styles.statusBadge, item.status === 'present' ? styles.badgeEmerald : styles.badgeRose]}>
                      <Text style={[styles.statusText, item.status === 'present' ? styles.textEmerald : styles.textRose]}>
                         {item.status.toUpperCase()}
                      </Text>
                   </View>
                </View>
              );
           })}
        </View>

        {/* Export Button */}
        <TouchableOpacity style={styles.exportBtn} onPress={() => renderFallback('Record Export')}>
           <Text style={styles.exportIcon}>📥</Text>
           <Text style={styles.exportText}>EXPORT DETAILED REPORT</Text>
        </TouchableOpacity>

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
    borderBottomColor: 'rgba(0,17,58,0.05)',
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backIcon: {
    fontSize: 20,
    color: '#1e3a8a',
  },
  brandTitle: {
    fontSize: 18,
    color: '#1e3a8a',
    fontStyle: 'italic',
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primaryContainer,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 80,
  },
  archivalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  accentLine: {
    width: 2,
    height: 48,
    backgroundColor: COLORS.secondary,
    marginRight: 16,
    marginTop: 4,
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.secondary,
    marginBottom: 6,
  },
  pageTitle: {
    fontSize: 32,
    fontStyle: 'italic',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 24,
    borderRadius: 12,
    ...THEME_COLORS.SHADOWS?.small,
    borderLeftWidth: 4,
  },
  statCardBlue: {
    borderLeftColor: COLORS.primary,
  },
  statCardGold: {
    borderLeftColor: COLORS.secondary,
  },
  statCardLow: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 24,
    borderRadius: 12,
  },
  statCardPrimary: {
    flex: 2,
    minWidth: '90%',
    backgroundColor: COLORS.primary,
    padding: 24,
    borderRadius: 12,
    justifyContent: 'center',
  },
  statHint: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.outline,
    marginBottom: 4,
  },
  statHintLight: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  statValueLight: {
    fontSize: 24,
    fontStyle: 'italic',
    color: COLORS.onPrimary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  controlBox: {
    backgroundColor: 'rgba(238, 238, 238, 0.5)',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    marginBottom: 32,
  },
  searchWrapper: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    height: 54,
    marginBottom: 24,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontStyle: 'italic',
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  filterGrid: {
    flexDirection: width > 768 ? 'row' : 'column',
    gap: 16,
  },
  dropdownWrap: {
    flex: 1,
    gap: 8,
  },
  dropLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: COLORS.secondary,
    paddingLeft: 4,
  },
  dropBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    height: 48,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  dropText: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: '500',
  },
  recordsList: {
    gap: 16,
    marginBottom: 32,
  },
  recordCard: {
    backgroundColor: COLORS.surfaceContainerLowest,
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    ...THEME_COLORS.SHADOWS?.small,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardMain: {
    flexDirection: 'row',
    gap: 20,
    flex: 1,
  },
  dateBlock: {
    width: 60,
    height: 60,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#fff',
  },
  dateMonth: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 2,
  },
  dateDay: {
    fontSize: 22,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    lineHeight: 24,
  },
  cardContent: {
    flex: 1,
    gap: 6,
  },
  moduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  courseTitle: {
    fontSize: 18,
    color: COLORS.primary,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  codeBadge: {
    backgroundColor: COLORS.primaryFixed,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  codeText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.onPrimaryFixedVariant,
    letterSpacing: -0.5,
  },
  profText: {
    fontSize: 13,
    color: COLORS.outline,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaIcon: {
    fontSize: 12,
  },
  metaLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.onSurfaceVariant,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  badgeEmerald: {
    backgroundColor: COLORS.emerald50,
  },
  badgeRose: {
    backgroundColor: COLORS.rose50,
  },
  textEmerald: {
    color: COLORS.emerald700,
  },
  textRose: {
    color: COLORS.rose700,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  exportBtn: {
    backgroundColor: COLORS.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 18,
    borderRadius: 16,
    ...THEME_COLORS.SHADOWS?.medium,
  },
  exportIcon: {
    fontSize: 20,
    color: COLORS.onPrimary,
  },
  exportText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.onPrimary,
  },
  emptyWrap: {
    padding: 40,
    alignItems: 'center',
  },
  emptyTxt: {
    color: COLORS.outline,
    fontStyle: 'italic',
  }
});
