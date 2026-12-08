import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { KeyboardForm } from '@/src/components/KeyboardForm';
import {
  AppText,
  PrimaryButton,
  Screen,
  TextField,
} from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { ApiError } from '@/src/services/apiClient';
import { marketplaceApi } from '@/src/services/marketplaceApi';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const params = useLocalSearchParams<{ email?: string; code?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [code, setCode] = useState(params.code ?? '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email');
      return;
    }
    if (!code.trim() || code.trim().length < 4) {
      setError('Enter the reset code from your email');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }

    setError(undefined);
    setBusy(true);
    try {
      await marketplaceApi.resetPassword({
        email: email.trim(),
        code: code.trim(),
        password,
      });
      setDone(true);
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not reset password',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <KeyboardForm centered>
        <AppText variant="h1">
          {done ? 'Password updated' : 'Set new password'}
        </AppText>
        <AppText variant="body" color={palette.muted}>
          {done
            ? 'You can log in with your new password now.'
            : 'Enter the code from your email and choose a new password.'}
        </AppText>

        {!done ? (
          <>
            <TextField
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextField
              label="Reset code"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              autoCapitalize="none"
            />
            <TextField
              label="New password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <TextField
              label="Confirm password"
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
            />
            {error ? (
              <AppText variant="caption" color={palette.danger}>
                {error}
              </AppText>
            ) : null}
            <PrimaryButton
              label="Update password"
              loading={busy}
              onPress={() => {
                void submit();
              }}
            />
          </>
        ) : (
          <PrimaryButton
            label="Go to login"
            onPress={() => router.replace('/(auth)/login')}
          />
        )}
      </KeyboardForm>
    </Screen>
  );
}
