import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button, InputField, ScreenContainer } from '../../components';
import { DEMO_CREDENTIALS, useAuth } from '../../context/AuthContext';
import { borderRadius, colors, spacing, typography } from '../../theme/tokens';

export function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = (targetEmail, targetPassword) => {
    const errors = {};
    if (!targetEmail.trim() || !targetEmail.includes('@')) {
      errors.email = 'Informe um e-mail institucional válido.';
    }
    if (!targetPassword || targetPassword.length < 6) {
      errors.password = 'A senha deve ter pelo menos 6 caracteres.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (customCredentials) => {
    const targetEmail = (customCredentials?.email ?? email).trim();
    const targetPassword = customCredentials?.password ?? password;
    setServerError('');

    if (!validate(targetEmail, targetPassword)) {
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: targetEmail, password: targetPassword });
    } catch (error) {
      setServerError(error.message || 'Não foi possível entrar.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    handleLogin(DEMO_CREDENTIALS);
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandBlock}>
            <View style={styles.brandMark}>
              <Ionicons name="school-outline" size={28} color={colors.textOnPrimary} />
            </View>
            <Text style={styles.brandName}>WhatIF</Text>
            <Text style={styles.title}>Centralize seus estudos</Text>
            <Text style={styles.subtitle}>
              Materiais das disciplinas, progresso real e assistente acadêmico do IFPE.
            </Text>
          </View>

          <View style={styles.formCard}>
            {serverError ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
                <Text style={styles.errorBannerText}>{serverError}</Text>
              </View>
            ) : null}

            <InputField
              label="E-mail institucional"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder="seunome@discente.ifpe.edu.br"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              icon="mail-outline"
              error={fieldErrors.email}
            />

            <InputField
              label="Senha"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
              }}
              placeholder="Mínimo de 6 caracteres"
              secureTextEntry
              autoCapitalize="none"
              icon="lock-closed-outline"
              error={fieldErrors.password}
              returnKeyType="done"
              onSubmitEditing={() => handleLogin()}
            />

            <View style={styles.actions}>
              <Button
                title="Entrar"
                onPress={() => handleLogin()}
                loading={submitting}
              />

              <Button
                title="Entrar com conta demo"
                variant="outline"
                size="sm"
                icon="flash-outline"
                disabled={submitting}
                onPress={handleDemoLogin}
              />
            </View>
          </View>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Ainda não tem acesso?</Text>
            <Pressable
              hitSlop={8}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.footerLink}>Criar conta de estudante</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.xl,
  },
  brandBlock: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandMark: {
    width: 60,
    height: 60,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  brandName: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.md,
    color: colors.primary,
    letterSpacing: 0.2,
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    lineHeight: typography.lineHeight['2xl'],
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.base,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 320,
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.errorTint,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    lineHeight: typography.lineHeight.sm,
    color: colors.error,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
  },
  footerText: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
  },
  footerLink: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.sm,
    color: colors.primary,
  },
});
