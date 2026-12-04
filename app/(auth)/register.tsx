import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AnimatedScreen } from '@/src/components/AnimatedScreen';
import { KeyboardForm } from '@/src/components/KeyboardForm';
import {
  AppText,
  PrimaryButton,
  TextField,
} from '@/src/components/ui';
import { useApp } from '@/src/context/AppProviders';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import type { UserRole } from '@/src/types/models';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useApp();
  const { palette } = useTheme();
  const params = useLocalSearchParams<{ role?: string }>();
  const initialRole: UserRole = params.role === 'host' ? 'host' : 'booker';
  const [formError, setFormError] = useState<string | undefined>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(initialRole);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Name is required';
    if (!email.trim() || !email.includes('@')) next.email = 'Enter a valid email';
    if (!phone.trim()) next.phone = 'Phone is required';
    if (!password || password.length < 6) next.password = 'Password must be at least 6 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const finish = async () => {
    if (!validate()) return;
    setBusy(true);
    setFormError(undefined);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role,
      });
      requestAnimationFrame(() => {
        router.replace(
          role === 'host'
            ? '/(host)/(tabs)/dashboard'
            : '/(booker)/(tabs)/explore',
        );
      });
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatedScreen>
      <KeyboardForm>
        <View style={styles.header}>
          <AppText variant="h1">Create your account</AppText>
          <AppText variant="body" color={palette.muted}>
            Join Offility to book flexible workspaces nearby — or list yours.
          </AppText>
        </View>

        <TextField
          label="Full name"
          value={name}
          onChangeText={setName}
          error={errors.name}
        />
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          error={errors.email}
        />
        <TextField
          label="Phone"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          error={errors.phone}
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          error={errors.password}
        />

        <View style={styles.roleBlock}>
          <AppText variant="label" color={palette.muted}>
            I want to…
          </AppText>
          <View style={styles.roleRow}>
            {(
              [
                { id: 'booker' as const, label: 'Book workspaces' },
                { id: 'host' as const, label: 'List a workspace' },
              ] as const
            ).map((opt) => {
              const active = role === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setRole(opt.id)}
                  style={[
                    styles.roleChip,
                    {
                      backgroundColor: active ? palette.primarySoft : palette.surface,
                      borderColor: active ? palette.primary : palette.border,
                    },
                  ]}>
                  <AppText
                    variant="bodyStrong"
                    color={active ? palette.primary : palette.ink}>
                    {opt.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {formError ? (
          <AppText variant="caption" color={palette.danger}>
            {formError}
          </AppText>
        ) : null}

        <PrimaryButton
          label="Create account"
          onPress={() => {
            void finish();
          }}
          loading={busy}
        />
        <View style={styles.footer}>
          <AppText color={palette.muted}>Already have an account? </AppText>
          <Link href="/(auth)/login" asChild>
            <Pressable>
              <AppText variant="bodyStrong" color={palette.primary}>
                Log in
              </AppText>
            </Pressable>
          </Link>
        </View>
      </KeyboardForm>
    </AnimatedScreen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.xs, marginBottom: spacing.xs },
  roleBlock: { gap: spacing.xs },
  roleRow: { flexDirection: 'row', gap: spacing.sm },
  roleChip: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    flexWrap: 'wrap',
  },
});
