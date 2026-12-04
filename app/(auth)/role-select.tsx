import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  AppText,
  PrimaryButton,
  Screen,
} from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { radius, spacing } from '@/src/theme/tokens';
import type { UserRole } from '@/src/types/models';

const OPTIONS: {
  id: UserRole;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    id: 'booker',
    title: 'I want to book',
    subtitle: 'Discover desks, rooms, and studios nearby — then book and get to work.',
    icon: 'search-outline',
  },
  {
    id: 'host',
    title: 'I want to host',
    subtitle: 'List your flexible workspace, manage requests, and welcome your community.',
    icon: 'business-outline',
  },
];

export default function RoleSelectScreen() {
  const router = useRouter();
  const { palette, shadow } = useTheme();
  const [role, setRole] = useState<UserRole>('booker');

  return (
    <Screen>
      <View style={styles.content}>
        <AppText variant="h1">How will you use Offility?</AppText>
        <AppText variant="body" color={palette.muted}>
          Book nearby workspaces — or list yours. You can create an account next.
        </AppText>

        <View style={styles.options}>
          {OPTIONS.map((opt) => {
            const active = role === opt.id;
            return (
              <Pressable
                key={opt.id}
                onPress={() => setRole(opt.id)}
                style={[
                  styles.card,
                  shadow.card,
                  {
                    backgroundColor: active ? palette.primarySoft : palette.surface,
                    borderColor: active ? palette.primary : 'transparent',
                  },
                ]}>
                <View
                  style={[
                    styles.iconWrap,
                    {
                      backgroundColor: active ? palette.primarySoft : palette.canvas,
                    },
                  ]}>
                  <Ionicons
                    name={opt.icon}
                    size={24}
                    color={active ? palette.primary : palette.muted}
                  />
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <AppText variant="h3">{opt.title}</AppText>
                  <AppText variant="caption" color={palette.muted}>
                    {opt.subtitle}
                  </AppText>
                </View>
                <Ionicons
                  name={active ? 'radio-button-on' : 'radio-button-off'}
                  size={22}
                  color={active ? palette.primary : palette.border}
                />
              </Pressable>
            );
          })}
        </View>

        <PrimaryButton
          label="Continue"
          onPress={() =>
            router.push({
              pathname: '/(auth)/register',
              params: { role },
            })
          }
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  options: { gap: spacing.sm },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 2,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
