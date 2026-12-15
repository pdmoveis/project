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
import { useAuth } from '../../context/AuthContext';
import { borderRadius, colors, spacing, typography } from '../../theme/tokens';

export function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [course, setCourse] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errors = {};
    if (name.trim().length < 2) {
      errors.name = 'Informe seu nome completo.';
    }
    if (course.trim().length < 2) {
      errors.course = 'Informe seu curso no IFPE.';
    }
    if (!email.trim() || !email.includes('@')) {
      errors.email = 'Informe um e-mail válido.';
    }
    if (password.length < 6) {
      errors.password = 'A senha deve ter pelo menos 6 caracteres.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async () => {
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        course: course.trim(),
        email: email.trim(),
        password,
      });
    } catch (error) {
      setServerError(error.message || 'Não foi possível criar a conta.');
    } finally {
      setSubmitting(false);
    }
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
          <Pressable
            hitSlop={8}
            onPress={() => navigation.goBack()}
            style={styles.backRow}
          >
            <Ionicons name="arrow-back" size={20} color={colors.primary} />
            <Text style={styles.backText}>Voltar para o login</Text>
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.title}>Criar conta</Text>
            <Text style={styles.subtitle}>
              Cadastro de estudante para acessar disciplinas e o assistente WhatIF.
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
              label="Nome completo"
              value={name}
              onChangeText={(value) => {
                setName(value);
                if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder="Ex: Ana Beatriz Lima"
              icon="person-outline"
              error={fieldErrors.name}
            />

            <InputField
              label="Curso"
              value={course}
              onChangeText={(value) => {
                setCourse(value);
                if (fieldErrors.course) setFieldErrors((prev) => ({ ...prev, course: '' }));
              }}
              placeholder="Ex: ADS • IFPE Campus Paulista"
              icon="ribbon-outline"
              error={fieldErrors.course}
            />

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
              onSubmitEditing={handleRegister}
            />

            <Button
              title="Criar conta e entrar"
              onPress={handleRegister}
              loading={submitting}
            />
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
    padding: spacing.xl,
    gap: spacing.lg,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
  },
  backText: {
    fontFamily: typography.fontFamily.semiBold,
    fontSize: typography.fontSize.sm,
    color: colors.primary,
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    lineHeight: typography.lineHeight['2xl'],
    color: colors.text,
  },
  subtitle: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.base,
    lineHeight: typography.lineHeight.base,
    color: colors.textSecondary,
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
});
