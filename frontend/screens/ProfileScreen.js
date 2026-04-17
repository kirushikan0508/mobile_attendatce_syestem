import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  const infoRows = [
    { label: 'Name', value: user?.name },
    { label: 'Email', value: user?.email },
    { label: 'Role', value: user?.role?.toUpperCase() },
    ...(user?.studentId ? [{ label: 'Student ID', value: user.studentId }] : []),
    ...(user?.department ? [{ label: 'Department', value: user.department }] : []),
  ];

  return (
    <View style={styles.container}>
      <View style={styles.avatarWrap}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
          </Text>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>
            {user?.role === 'student' ? '🎒' : '👩‍🏫'} {user?.role}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        {infoRows.map(({ label, value }, i) => (
          <View key={label} style={[styles.row, i < infoRows.length - 1 && styles.rowBorder]}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={styles.rowValue}>{value || '—'}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
        <Text style={styles.logoutText}>🚪 Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg, paddingTop: 60,
  },
  avatarWrap: { alignItems: 'center', marginBottom: SPACING.xl },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center',
    ...SHADOWS.glow,
  },
  avatarText: { fontSize: 32, fontWeight: '700', color: COLORS.white },
  name: {
    fontSize: FONTS.sizes.xl, fontWeight: '700',
    color: COLORS.white, marginTop: SPACING.md,
  },
  roleBadge: {
    backgroundColor: COLORS.primary + '20', paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs, borderRadius: RADIUS.full, marginTop: SPACING.sm,
  },
  roleText: { color: COLORS.primaryLight, fontSize: FONTS.sizes.sm, fontWeight: '600' },
  card: {
    backgroundColor: COLORS.surface, borderRadius: RADIUS.lg,
    padding: SPACING.md, ...SHADOWS.small,
  },
  row: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: SPACING.md, paddingHorizontal: SPACING.sm,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  rowLabel: { color: COLORS.textSecondary, fontSize: FONTS.sizes.md },
  rowValue: { color: COLORS.text, fontSize: FONTS.sizes.md, fontWeight: '600' },
  logoutBtn: {
    backgroundColor: COLORS.error + '20', borderRadius: RADIUS.sm,
    padding: SPACING.md, alignItems: 'center', marginTop: SPACING.xl,
    borderWidth: 1, borderColor: COLORS.error + '40',
  },
  logoutText: { color: COLORS.error, fontSize: FONTS.sizes.lg, fontWeight: '600' },
});
