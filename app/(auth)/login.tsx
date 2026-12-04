import { Link, useRouter } from 'expo-router';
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
import { spacing } from '@/src/theme/tokens';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useApp();
  const { palette } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>(
    {},
  );
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const next: typeof errors = {};
    if (!email.trim() || !email.includes('@')) next.email = 'Enter a valid email';
    if (!password || password.length < 6) next.password = 'Password must be at least 6 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    setBusy(true);
    try {
      const loggedIn = await login(email.trim(), password);
      requestAnimationFrame(() => {
        router.replace(
          loggedIn.role === 'host'
            ? '/(host)/(tabs)/dashboard'
            : '/(booker)/(tabs)/explore',
        );
      });
    } catch (e) {
      setErrors({
        form: e instanceof Error ? e.message : 'Login failed',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatedScreen>
      <KeyboardForm centered>
        <View style={styles.header}>
          <AppText variant="h1">Welcome back</AppText>
          <AppText variant="body" color={palette.muted}>
            Sign in to book nearby workspaces or manage yours.
          </AppText>
        </View>

        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          error={errors.email}
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
          error={errors.password}
        />

        <Pressable onPress={() => router.push('/(auth)/forgot-password')} hitSlop={8}>
          <AppText variant="bodyStrong" color={palette.primary}>
            Forgot password?
          </AppText>
        </Pressable>

        {errors.form ? (
          <AppText variant="caption" color={palette.danger}>
            {errors.form}
          </AppText>
        ) : null}

        <PrimaryButton
          label="Log in"
          onPress={() => {
            void submit();
          }}
          loading={busy}
        />

        <View style={styles.footer}>
          <AppText color={palette.muted}>New here? </AppText>
          <Link href="/(auth)/register" asChild>
            <Pressable>
              <AppText variant="bodyStrong" color={palette.primary}>
                Create an account
              </AppText>
            </Pressable>
          </Link>
        </View>
      </KeyboardForm>
    </AnimatedScreen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.xs, marginBottom: spacing.sm },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
});
