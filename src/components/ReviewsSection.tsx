import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { AppText } from '@/src/components/ui';
import { useTheme } from '@/src/context/ThemeProvider';
import { marketplaceApi } from '@/src/services/marketplaceApi';
import { fonts, radius, spacing } from '@/src/theme/tokens';
import type { Review } from '@/src/types/models';

function formatReviewDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function StarRow({
  rating,
  size = 14,
}: {
  rating: number;
  size?: number;
}) {
  const { palette } = useTheme();
  return (
    <View style={styles.stars}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Ionicons
          key={value}
          name={value <= rating ? 'star' : 'star-outline'}
          size={size}
          color={value <= rating ? palette.primary : palette.border}
        />
      ))}
    </View>
  );
}

function ReviewCard({ review }: { review: Review }) {
  const { palette, shadow } = useTheme();
  return (
    <View
      style={[
        styles.card,
        shadow.soft,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}>
      <View style={styles.cardTop}>
        <View style={[styles.avatar, { backgroundColor: palette.accentSoft }]}>
          <AppText variant="bodyStrong" color={palette.accent}>
            {initials(review.bookerName)}
          </AppText>
        </View>
        <View style={styles.cardMeta}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {review.bookerName}
          </AppText>
          <View style={styles.metaRow}>
            <StarRow rating={review.rating} />
            {review.createdAt ? (
              <AppText variant="caption" color={palette.muted}>
                {formatReviewDate(review.createdAt)}
              </AppText>
            ) : null}
          </View>
        </View>
      </View>
      {review.comment ? (
        <AppText color={palette.ink} style={styles.comment}>
          {review.comment}
        </AppText>
      ) : (
        <AppText color={palette.muted} style={styles.comment}>
          Rated this workspace without a written comment.
        </AppText>
      )}
    </View>
  );
}

export function ReviewsSection({
  spaceId,
  emptyMessage = 'No guest reviews yet.',
  title = 'Reviews',
  subtitle,
  compactEmpty = false,
  preview = false,
  onOpen,
}: {
  spaceId: string;
  rating?: number;
  reviewCount?: number;
  emptyMessage?: string;
  title?: string;
  subtitle?: string;
  /** Booker detail: keep empty state small so it does not dominate the page. */
  compactEmpty?: boolean;
  /** Show summary + one snippet; tap opens the full reviews page. */
  preview?: boolean;
  onOpen?: () => void;
}) {
  const { palette, shadow } = useTheme();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadedSpaceId, setLoadedSpaceId] = useState<string | null>(null);
  const loading = loadedSpaceId !== spaceId;

  useEffect(() => {
    let cancelled = false;
    void marketplaceApi
      .listSpaceReviews(spaceId)
      .then((next) => {
        if (cancelled) return;
        setReviews(next);
        setLoadedSpaceId(spaceId);
      })
      .catch(() => {
        if (cancelled) return;
        setReviews([]);
        setLoadedSpaceId(spaceId);
      });
    return () => {
      cancelled = true;
    };
  }, [spaceId]);

  const summary = useMemo(() => {
    if (reviews.length === 0) {
      return { rating: 0, count: 0 };
    }
    const avg =
      Math.round(
        (reviews.reduce((sum, review) => sum + review.rating, 0) /
          reviews.length) *
          10,
      ) / 10;
    return { rating: avg, count: reviews.length };
  }, [reviews]);

  if (loading) {
    return (
      <View style={styles.wrap}>
        <View style={styles.titleBlock}>
          <AppText variant="h3">{title}</AppText>
        </View>
        <View style={styles.loadingRow}>
          <ActivityIndicator color={palette.primary} />
          <AppText color={palette.muted}>Loading reviews…</AppText>
        </View>
      </View>
    );
  }

  if (summary.count === 0) {
    if (compactEmpty) {
      const body = (
        <View
          style={[
            styles.compactEmpty,
            { backgroundColor: palette.primarySoft },
          ]}>
          <Ionicons name="star-outline" size={16} color={palette.primary} />
          <AppText variant="caption" color={palette.ink} style={styles.compactText}>
            {emptyMessage}
          </AppText>
          {onOpen ? (
            <Ionicons name="chevron-forward" size={16} color={palette.muted} />
          ) : null}
        </View>
      );
      return onOpen ? (
        <Pressable onPress={onOpen} accessibilityRole="button">
          {body}
        </Pressable>
      ) : (
        body
      );
    }

    return (
      <View style={styles.wrap}>
        <View style={styles.titleBlock}>
          <AppText variant="h3">{title}</AppText>
          {subtitle ? (
            <AppText color={palette.muted} style={styles.subtitle}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <View
            style={[styles.emptyIcon, { backgroundColor: palette.primarySoft }]}>
            <Ionicons name="chatbubbles-outline" size={26} color={palette.primary} />
          </View>
          <AppText variant="bodyStrong" style={styles.emptyTitle}>
            No reviews yet
          </AppText>
          <AppText color={palette.muted} style={styles.emptyBody}>
            {emptyMessage}
          </AppText>
        </View>
      </View>
    );
  }

  const visibleReviews = preview ? reviews.slice(0, 1) : reviews;

  const content = (
    <View style={styles.wrap}>
      <View style={styles.titleRow}>
        <View style={styles.titleBlock}>
          <AppText variant="h3">{title}</AppText>
          {subtitle ? (
            <AppText color={palette.muted} style={styles.subtitle}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {preview && onOpen ? (
          <Ionicons name="chevron-forward" size={20} color={palette.muted} />
        ) : null}
      </View>

      <View
        style={[
          styles.summaryCard,
          shadow.soft,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}>
        <View
          style={[styles.scoreBadge, { backgroundColor: palette.primarySoft }]}>
          <AppText variant="h2" color={palette.primary} style={styles.score}>
            {summary.rating.toFixed(1)}
          </AppText>
          <StarRow rating={Math.round(summary.rating)} size={16} />
        </View>
        <View style={styles.summaryCopy}>
          <AppText variant="bodyStrong">Guest rating</AppText>
          <AppText color={palette.muted}>
            Based on {summary.count}{' '}
            {summary.count === 1 ? 'review' : 'reviews'}
          </AppText>
          {preview && onOpen ? (
            <AppText variant="caption" color={palette.primary}>
              Tap to read all reviews
            </AppText>
          ) : null}
        </View>
      </View>

      <View style={styles.list}>
        {visibleReviews.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </View>

      {preview && onOpen && summary.count > 1 ? (
        <Pressable
          onPress={onOpen}
          style={[
            styles.seeAll,
            { borderColor: palette.border, backgroundColor: palette.surface },
          ]}>
          <AppText variant="bodyStrong" color={palette.primary}>
            See all {summary.count} reviews
          </AppText>
          <Ionicons name="arrow-forward" size={16} color={palette.primary} />
        </Pressable>
      ) : null}
    </View>
  );

  if (preview && onOpen) {
    return (
      <Pressable onPress={onOpen} accessibilityRole="button">
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titleBlock: {
    flex: 1,
    gap: 4,
  },
  subtitle: {
    lineHeight: 20,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  compactEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  compactText: {
    flex: 1,
    lineHeight: 18,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  scoreBadge: {
    minWidth: 88,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  score: {
    fontFamily: fonts.displayBold,
  },
  summaryCopy: {
    flex: 1,
    gap: 2,
  },
  emptyCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  emptyTitle: {
    textAlign: 'center',
  },
  emptyBody: {
    textAlign: 'center',
    lineHeight: 20,
  },
  list: {
    gap: spacing.sm,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMeta: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  stars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  comment: {
    lineHeight: 22,
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
  },
});
