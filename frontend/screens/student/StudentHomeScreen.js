import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';

export default function StudentHomeScreen({ navigation }) {
  const { user, logout } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hi, {user?.name?.split(' ')[0]} 👋</Text>
          <Text style={styles.courseText}>{user?.course}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutBtnText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.heroCard}>
        <View style={styles.heroIconBox}>
          <Text style={styles.heroIcon}>📸</Text>
        </View>
        <Text style={styles.heroTitle}>Check-In Now</Text>
        <Text style={styles.heroSub}>Scan the dynamic QR code displayed by your lecturer.</Text>
        
        <TouchableOpacity 
          style={styles.scanBtn}
          onPress={() => navigation.navigate('Scan')}
        >
          <Text style={styles.scanBtnText}>Open Scanner</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Verification Requirements</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoDot}>•</Text>
          <Text style={styles.infoText}>Must be within 100 metres of the lecture hall.</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoDot}>•</Text>
          <Text style={styles.infoText}>Face scan must match registered biometric profile.</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: SPACING.lg, paddingTop: 60, paddingBottom: SPACING.lg,
    backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  greeting: { fontSize: FONTS.sizes.xl, fontWeight: '800', color: COLORS.text },
  courseText: { fontSize: FONTS.sizes.md, color: COLORS.primary, fontWeight: '600', marginTop: 2 },
  logoutBtn: { backgroundColor: COLORS.surface, paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border },
  logoutBtnText: { color: COLORS.error, fontWeight: '600', fontSize: FONTS.sizes.sm },
  
  heroCard: {
    backgroundColor: COLORS.white, marginHorizontal: SPACING.lg, marginTop: SPACING.xl,
    borderRadius: RADIUS.lg, padding: SPACING.xl, alignItems: 'center',
    ...SHADOWS.medium, borderWidth: 1, borderColor: COLORS.border
  },
  heroIconBox: { backgroundColor: 'rgba(26, 115, 232, 0.1)', padding: 20, borderRadius: 100, marginBottom: SPACING.md },
  heroIcon: { fontSize: 40 },
  heroTitle: { fontSize: FONTS.sizes.xl, color: COLORS.text, fontWeight: '800', marginBottom: 4 },
  heroSub: { fontSize: FONTS.sizes.sm, color: COLORS.textSecondary, textAlign: 'center', marginBottom: SPACING.xl },
  scanBtn: {
    backgroundColor: COLORS.primary, width: '100%', padding: SPACING.md,
    borderRadius: RADIUS.md, alignItems: 'center', ...SHADOWS.small
  },
  scanBtnText: { color: COLORS.white, fontSize: FONTS.sizes.md, fontWeight: 'bold' },

  infoBox: { marginHorizontal: SPACING.lg, marginTop: SPACING.xxl, backgroundColor: COLORS.surface, padding: SPACING.lg, borderRadius: RADIUS.md },
  infoTitle: { fontSize: FONTS.sizes.sm, fontWeight: 'bold', color: COLORS.textSecondary, marginBottom: SPACING.sm, textTransform: 'uppercase' },
  infoRow: { flexDirection: 'row', marginBottom: 6 },
  infoDot: { color: COLORS.primary, fontWeight: 'bold', marginRight: 8, fontSize: FONTS.sizes.md },
  infoText: { color: COLORS.text, fontSize: FONTS.sizes.sm, flex: 1, lineHeight: 20 }
});
