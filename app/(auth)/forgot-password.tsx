import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { KeyboardForm } from '@/src/components/KeyboardForm';
import {
  AppText,
  PrimaryButton,
  Screen,
  SecondaryButton,
  TextField,
} from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { ApiError } from '@/src/services/apiClient';
import { marketplaceApi } from '@/src/services/marketplaceApi';
import { radius, spacing } from '@/src/theme/tokens';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [devCode, setDevCode] = useState<string | undefined>();

  const submit = async () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email');
      return;
    }
    setError(undefined);
    setBusy(true);
    try {
      const result = await marketplaceApi.forgotPassword(email.trim());
      setSent(true);
      setDevCode(result.devResetCode);
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Could not send reset code',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <KeyboardForm centered>
        <AppText variant="h1">Reset password</AppText>
        <AppText variant="body" color={palette.muted}>
          Enter your email and we&apos;ll send a 6-digit code if an account
          exists.
        </AppText>

        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          error={error}
          editable={!sent}
        />

        {sent ? (
          <View
            style={[
              styles.message,
              {
                backgroundColor: palette.isDark
                  ? 'rgba(61, 220, 151, 0.14)'
                  : '#ECFDF5',
              },
            ]}>
            <AppText variant="bodyStrong" color={palette.success}>
              {devCode ? 'Code ready' : 'Check your inbox'}
            </AppText>
            <AppText variant="body" color={palette.muted}>
              {devCode
                ? 'Email delivery is unavailable right now, so use the code below.'
                : 'We sent a 6-digit reset code to your email. It expires in 15 minutes. Check spam if you do not see it.'}
            </AppText>
            {devCode ? (
              <AppText variant="bodyStrong" color={palette.primary}>
                Code: {devCode}
              </AppText>
            ) : null}
          </View>
        ) : null}

        {sent ? (
          <>
            <PrimaryButton
              label="Enter reset code"
              onPress={() =>
                router.push({
                  pathname: '/(auth)/reset-password',
                  params: {
                    email: email.trim(),
                    ...(devCode ? { code: devCode } : {}),
                  },
                })
              }
            />
            <SecondaryButton
              label={busy ? 'Sending…' : 'Resend code'}
              onPress={() => {
                void submit();
              }}
              disabled={busy}
            />
            <SecondaryButton
              label="Back to login"
              onPress={() => router.replace('/(auth)/login')}
            />
          </>
        ) : (
          <PrimaryButton
            label="Send reset code"
            loading={busy}
            onPress={() => {
              void submit();
            }}
          />
        )}
      </KeyboardForm>
    </Screen>
  );
}

const styles = StyleSheet.create({
  message: {
    gap: spacing.xs,
    borderRadius: radius.md,
    padding: spacing.md,
  },
});
