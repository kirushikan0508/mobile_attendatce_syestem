import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

export default function LecturerRegisterScreen({ navigation }) {
  const { registerLecturer } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);

  // Form payload
  const [formData, setFormData] = useState({
    lecturer_id: '', name: '', email: '', password: ''
  });

  const handleRegistration = async () => {
    if (!formData.lecturer_id || !formData.name || !formData.email || !formData.password) {
      return showToast('Please fill out all fields', 'error');
    }

    setLoading(true);
    try {
      const result = await registerLecturer(formData);
      
      if (!result.success) {
        setLoading(false);
        return showToast(result.error, 'error');
      }

      showToast('Registration complete!', 'success');
      // AuthContext handles state update, App.js handles navigation to Lecturer stack
    } catch (error) {
      setLoading(false);
      showToast('Registration failed.', 'error');
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 50, paddingTop: 60 }}>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Lecturer Account</Text>
          <Text style={styles.subtitle}>Create your teaching profile</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Lecturer ID</Text>
          <TextInput 
            style={styles.input} 
            placeholder="e.g. L99001" 
            placeholderTextColor={COLORS.textMuted} 
            value={formData.lecturer_id} 
            onChangeText={t => setFormData({...formData, lecturer_id: t})} 
          />
          
          <Text style={styles.label}>Full Name</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Dr. Jane Smith" 
            placeholderTextColor={COLORS.textMuted} 
            value={formData.name} 
            onChangeText={t => setFormData({...formData, name: t})} 
          />
          
          <Text style={styles.label}>Email</Text>
          <TextInput 
            style={styles.input} 
            placeholder="jane.smith@university.edu" 
            keyboardType="email-address" 
            autoCapitalize="none"
            placeholderTextColor={COLORS.textMuted} 
            value={formData.email} 
            onChangeText={t => setFormData({...formData, email: t})} 
          />
          
          <Text style={styles.label}>Password</Text>
          <TextInput 
            style={styles.input} 
            placeholder="••••••••" 
            secureTextEntry
            placeholderTextColor={COLORS.textMuted} 
            value={formData.password} 
            onChangeText={t => setFormData({...formData, password: t})} 
          />

          <TouchableOpacity 
            style={[styles.actionBtn, {marginTop: SPACING.lg}]} 
            onPress={handleRegistration}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.actionBtnText}>Complete Registration</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.registerLink} onPress={() => navigation.goBack()}>
            <Text style={styles.registerText}>
              Already have an account? <Text style={styles.registerTextHighlight}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, 
    backgroundColor: COLORS.background, 
    paddingHorizontal: SPACING.xl,
  },
  headerContainer: { 
    marginBottom: SPACING.xl 
  },
  title: { 
    fontSize: FONTS.sizes.xxl, 
    fontWeight: '800', 
    color: COLORS.text, 
    marginBottom: SPACING.xs 
  },
  subtitle: { 
    fontSize: FONTS.sizes.md, 
    color: COLORS.textSecondary 
  },
  form: { 
    gap: SPACING.md 
  },
  label: { 
    fontSize: FONTS.sizes.sm, 
    color: COLORS.textSecondary, 
    fontWeight: '600', 
    marginBottom: -SPACING.xs 
  },
  input: { 
    backgroundColor: COLORS.surface, 
    borderRadius: RADIUS.md, 
    padding: SPACING.md, 
    color: COLORS.text, 
    borderWidth: 1, 
    borderColor: COLORS.border 
  },
  actionBtn: { 
    backgroundColor: COLORS.primary, 
    padding: SPACING.md, 
    borderRadius: RADIUS.md, 
    alignItems: 'center', 
    ...SHADOWS.medium 
  },
  actionBtnText: { 
    color: COLORS.white, 
    fontSize: FONTS.sizes.md, 
    fontWeight: 'bold' 
  },
  registerLink: { 
    alignItems: 'center', 
    marginTop: SPACING.xl 
  },
  registerText: { 
    color: COLORS.textSecondary, 
    fontSize: FONTS.sizes.md 
  },
  registerTextHighlight: { 
    color: COLORS.primary, 
    fontWeight: 'bold' 
  },
});
