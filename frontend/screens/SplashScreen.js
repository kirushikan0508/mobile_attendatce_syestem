import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { COLORS, FONTS } from '../constants/theme';

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.logoIcon}>🎓</Text>
      </View>
      <Text style={styles.logoText}>Attendify</Text>
      <Text style={styles.tagline}>Intelligent Campus Attendance</Text>
      <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 100,
    marginBottom: 20,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  logoIcon: {
    fontSize: 56,
  },
  logoText: {
    fontSize: 36,
    color: COLORS.primary,
    fontWeight: '800',
    marginBottom: 5,
  },
  tagline: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginBottom: 40,
  },
  loader: {
    marginTop: 20,
  },
});
