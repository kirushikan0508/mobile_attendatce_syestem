import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function VerifiedSuccessScreen({ route, navigation }) {
  const { user } = useAuth();
  const { attendance, course_name, location_name } = route.params || {};

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }) + ' • ' + date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('MainTabs')} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Attendance Verified</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Success Hero */}
        <View style={styles.heroSection}>
          <View style={styles.iconRingOuter}>
            <View style={styles.iconRingInner}>
              <View style={styles.iconCircle}>
                <MaterialCommunityIcons name="check" size={48} color={COLORS.white} />
              </View>
            </View>
          </View>
          <Text style={styles.heroTitle}>Attendance Marked Successfully!</Text>
          <Text style={styles.heroSubtitle}>
            Your presence has been digitally recorded and encrypted in the university's archival system.
          </Text>
        </View>

        {/* Registry Section */}
        <View style={styles.sectionHeader}>
          <View style={styles.accentLine} />
          <Text style={styles.sectionLabel}>CLASS REGISTRY ENTRY</Text>
        </View>

        <View style={styles.registryCard}>
          <View style={styles.primaryDetails}>
            <Text style={styles.detailLabel}>SUBJECT</Text>
            <Text style={styles.subjectText}>{course_name || 'Software Engineering'}</Text>
            
            <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                <MaterialCommunityIcons name="calendar-range" size={20} color={COLORS.primary} />
              </View>
              <View>
                <Text style={styles.infoLabel}>DATE & TIME</Text>
                <Text style={styles.infoValue}>{formatDate(attendance?.date)}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                <MaterialCommunityIcons name="map-marker-outline" size={20} color={COLORS.primary} />
              </View>
              <View>
                <Text style={styles.infoLabel}>LOCATION</Text>
                <Text style={styles.infoValue}>{location_name || 'Lecture Hall 04 - Faculty of Geomatics'}</Text>
              </View>
            </View>
          </View>

          <View style={styles.summaryBox}>
            <Text style={styles.summaryTitle}>Verification Summary</Text>
            
            <View style={styles.summaryItem}>
              <View style={styles.summaryItemLeft}>
                <View style={styles.checkCircle}>
                  <MaterialCommunityIcons name="check" size={12} color="#10B981" />
                </View>
                <Text style={styles.summaryText}>QR Code Verified</Text>
              </View>
              <View style={styles.secureBadge}>
                <Text style={styles.secureBadgeText}>SECURE</Text>
              </View>
            </View>

            <View style={styles.summaryItem}>
              <View style={styles.summaryItemLeft}>
                <View style={styles.checkCircle}>
                  <MaterialCommunityIcons name="check" size={12} color="#10B981" />
                </View>
                <Text style={styles.summaryText}>Face Identity Confirmed</Text>
              </View>
              <View style={styles.secureBadge}>
                <Text style={styles.secureBadgeText}>MATCHED</Text>
              </View>
            </View>

            <View style={styles.summaryItem}>
              <View style={styles.summaryItemLeft}>
                <View style={styles.checkCircle}>
                  <MaterialCommunityIcons name="check" size={12} color="#10B981" />
                </View>
                <Text style={styles.summaryText}>GPS Location Match</Text>
              </View>
              <View style={styles.secureBadge}>
                <Text style={styles.secureBadgeText}>VALID</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Bottom Snippets */}
        <View style={styles.bottomGrid}>
          <View style={styles.mapSnippet}>
             <Image 
                source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAT3fSHVPxeAJI5a1m3RxdZRKzWWrY47ln7sp_DwtECDtNTM1Nw_X3mDmx8rSUG5CHoD0XCYrKN2E_n63z6zIKuKnNxin7Ei-AVusA-tZIdASCywe4lD59i0ZV-nGRswUO1yLwpqJBFr72amGmfekahmhbqeO07CiVtLs9J4NootdpF6NWJseQoJJ89P7cI-V299vidoEWbHKPwaEoukHScoKePAVgpTkofp82QYQRUhonHH8A2y_k1ChE5s8ZIcYRCNbdIM9nBuYk' }}
                style={styles.mapImage}
             />
             <View style={styles.mapOverlay}>
                <MaterialCommunityIcons name="near-me" size={14} color={COLORS.primary} />
                <Text style={styles.mapOverlayText}>LIVE GEOFENCE ACTIVE</Text>
             </View>
          </View>
          
          <View style={styles.authBadge}>
            <MaterialCommunityIcons name="shield-check" size={32} color={COLORS.primary} />
            <Text style={styles.authStatus}>Authenticated</Text>
            <Text style={styles.authId}>Student ID: {user?.studentId || 'SAB/2021/402'}</Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity 
            style={styles.primaryAction}
            onPress={() => navigation.navigate('AttendanceHistory')}
          >
            <Text style={styles.primaryActionText}>VIEW ATTENDANCE RECORDS</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryAction}
            onPress={() => navigation.navigate('MainTabs')}
          >
            <Text style={styles.secondaryActionText}>BACK TO DASHBOARD</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,17,58,0.05)',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Newsreader_600SemiBold_Italic',
    color: COLORS.primary,
    marginLeft: SPACING.md,
    fontStyle: 'italic',
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: 100,
  },
  heroSection: {
    alignItems: 'center',
    marginVertical: SPACING.xl,
    textAlign: 'center',
  },
  iconRingOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  iconRingInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  heroTitle: {
    fontSize: 32,
    fontFamily: 'Newsreader_700Bold_Italic',
    color: COLORS.primary,
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: SPACING.xs,
  },
  heroSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: '85%',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    gap: SPACING.md,
  },
  accentLine: {
    width: 4,
    height: 32,
    backgroundColor: COLORS.secondary,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.textSecondary,
  },
  registryCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.medium,
    borderWidth: 1,
    borderColor: 'rgba(0,17,58,0.05)',
  },
  primaryDetails: {
    marginBottom: SPACING.xl,
  },
  detailLabel: {
    fontSize: 10,
    color: COLORS.secondary,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: SPACING.xs,
  },
  subjectText: {
    fontSize: 28,
    fontFamily: 'Newsreader_700Bold',
    color: COLORS.primary,
    marginBottom: SPACING.lg,
  },
  infoRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  infoIconBox: {
    padding: 8,
    backgroundColor: 'rgba(0,35,102,0.05)',
    borderRadius: RADIUS.md,
  },
  infoLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  summaryBox: {
    backgroundColor: '#F3F4F6',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  summaryTitle: {
    fontSize: 18,
    fontFamily: 'Newsreader_600SemiBold_Italic',
    color: COLORS.primary,
    fontStyle: 'italic',
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
    marginBottom: SPACING.md,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'between',
    marginBottom: SPACING.md,
  },
  summaryItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    flex: 1,
  },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  secureBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  secureBadgeText: {
    fontSize: 8,
    color: '#047857',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  bottomGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  mapSnippet: {
    flex: 2,
    height: 120,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    position: 'relative',
  },
  mapImage: {
    width: '100%',
    height: '100%',
    opacity: 0.6,
  },
  mapOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    gap: 4,
  },
  mapOverlayText: {
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 1,
  },
  authBadge: {
    flex: 1,
    backgroundColor: 'rgba(0,35,102,0.05)',
    borderRadius: RADIUS.lg,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  authStatus: {
    fontSize: 14,
    fontFamily: 'Newsreader_600SemiBold_Italic',
    color: COLORS.primary,
    fontStyle: 'italic',
    marginTop: 4,
  },
  authId: {
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 1,
    marginTop: 2,
  },
  actions: {
    marginTop: 40,
    gap: SPACING.md,
  },
  primaryAction: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  primaryActionText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },
  secondaryAction: {
    backgroundColor: COLORS.background,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,17,58,0.1)',
  },
  secondaryActionText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },
});
