import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { KeyboardForm } from '@/src/components/KeyboardForm';
import {
  AppText,
  PrimaryButton,
  Screen,
  TextField,
} from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [sent, setSent] = useState(false);

  const submit = () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email');
      return;
    }
    setError(undefined);
    setSent(true);
  };

  return (
    <Screen>
      <KeyboardForm centered>
        <AppText variant="h1">Reset password</AppText>
        <AppText variant="body" color={palette.muted}>
          Enter your email and we&apos;ll send reset instructions if an account exists.
        </AppText>

        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          error={error}
        />

        {sent ? (
          <View
            style={[
              styles.message,
              {
                backgroundColor: palette.isDark ? 'rgba(61, 220, 151, 0.14)' : '#ECFDF5',
              },
            ]}>
            <AppText variant="bodyStrong" color={palette.success}>
              Check your inbox
            </AppText>
            <AppText variant="body" color={palette.muted}>
              If an account is registered with that email, you&apos;ll receive a reset link shortly.
            </AppText>
          </View>
        ) : null}

        <PrimaryButton
          label={sent ? 'Back to login' : 'Send reset link'}
          onPress={sent ? () => router.back() : submit}
        />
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
