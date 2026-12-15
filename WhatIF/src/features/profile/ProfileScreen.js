import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Badge, Button, ProgressBar, ScreenContainer } from '../../components';
import { useAuth } from '../../context/AuthContext';
import { useStudy } from '../../context/StudyContext';
import { API_BASE_URL, checkHealth } from '../../services/api';
import { borderRadius, colors, spacing, typography } from '../../theme/tokens';

function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'IF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfileScreen() {
  const { user, logout } = useAuth();
  const {
    overallProgress,
    completedCount,
    totalContentsCount,
    notificationsEnabled,
    setNotificationsEnabled,
  } = useStudy();

  const [backendStatus, setBackendStatus] = useState({
    loading: true,
    online: false,
    aiConfigured: false,
  });

  useEffect(() => {
    let active = true;
    checkHealth()
      .then((res) => {
        if (!active) return;
        setBackendStatus({
          loading: false,
          online: res?.status === 'ok',
          aiConfigured: Boolean(res?.aiConfigured),
        });
      })
      .catch(() => {
        if (!active) return;
        setBackendStatus({
          loading: false,
          online: false,
          aiConfigured: false,
        });
      });

    return () => {
      active = false;
    };
  }, []);

  const initials = getInitials(user?.name);

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Perfil</Text>

        <View style={styles.identityCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{user?.name || 'Estudante IFPE'}</Text>
          <Text style={styles.course}>{user?.course || 'IFPE Campus Paulista'}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dados acadêmicos</Text>
          <View style={styles.infoRow}>
            <Ionicons name="mail-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.infoText}>{user?.email}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="card-outline" size={18} color={colors.textSecondary} />
            <Text style={styles.infoText}>Matrícula: {user?.registration}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardTitle}>Progresso nos estudos</Text>
            <Badge label={`${overallProgress}%`} variant="primary" />
          </View>
          <ProgressBar value={overallProgress} />
          <Text style={styles.helperText}>
            {completedCount} de {totalContentsCount} materiais marcados como concluídos.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View style={styles.switchCopy}>
              <Text style={styles.cardTitle}>Lembretes de revisão</Text>
              <Text style={styles.helperText}>
                Salva sua preferência de notificações localmente no dispositivo.
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.surfaceMuted, true: colors.primarySoft }}
              thumbColor={notificationsEnabled ? colors.primary : colors.surface}
            />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardTitle}>Conexão com o backend</Text>
            <Badge
              label={
                backendStatus.loading
                  ? 'Verificando...'
                  : backendStatus.online
                  ? 'Online'
                  : 'Offline'
              }
              variant={backendStatus.online ? 'success' : 'wood'}
            />
          </View>
          <Text style={styles.helperText}>Endpoint ativo: {API_BASE_URL}</Text>
          {!backendStatus.loading && backendStatus.online ? (
            <Text style={styles.helperText}>
              IA Gemini:{' '}
              {backendStatus.aiConfigured
                ? 'configurada e pronta'
                : 'chave GEMINI_API_KEY pendente no backend/.env'}
            </Text>
          ) : null}
        </View>

        <Button
          title="Sair da conta"
          variant="danger"
          icon="log-out-outline"
          onPress={logout}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
    gap: spacing.lg,
  },
  title: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize['2xl'],
    lineHeight: typography.lineHeight['2xl'],
    color: colors.text,
  },
  identityCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.xs,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  avatarText: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.xl,
    color: colors.textOnPrimary,
  },
  name: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.lg,
    color: colors.text,
    textAlign: 'center',
  },
  course: {
    fontFamily: typography.fontFamily.medium,
    fontSize: typography.fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontFamily: typography.fontFamily.bold,
    fontSize: typography.fontSize.base,
    color: colors.text,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoText: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.sm,
    color: colors.text,
  },
  helperText: {
    fontFamily: typography.fontFamily.regular,
    fontSize: typography.fontSize.xs,
    lineHeight: typography.lineHeight.xs + 2,
    color: colors.textSecondary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  switchCopy: {
    flex: 1,
    gap: 2,
  },
});
