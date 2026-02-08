/**
 * BarDetailScreen.tsx — Full detail view for a single bar.
 *
 * Features:
 * - Receives barId via navigation params
 * - Fetches bar details from API on mount
 * - Displays bar name, address, wait time, report count
 * - Pull-to-refresh to re-fetch data
 * - Loading state (LoadingState component)
 * - Error state with retry (ErrorState component)
 * - Placeholder section for "Recent Reports" (future feature)
 */

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  StyleSheet,
  Image,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import { BarDetail } from "../types/models";
import { fetchBarDetail } from "../services/api";
import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";
import { colors, getWaitTimeColor, formatWaitTime } from "../theme/colors";
import { spacing, radii, fontSizes } from "../theme/spacing";

type Props = NativeStackScreenProps<RootStackParamList, "BarDetail">;

export default function BarDetailScreen({ route, navigation }: Props) {
  const { barId } = route.params;

  // ── State ──────────────────────────────────────────────────────────
  const [bar, setBar] = useState<BarDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Data fetching ──────────────────────────────────────────────────
  const loadBarDetail = useCallback(async () => {
    try {
      setError(null);

      // Fetch real data from the backend
      const data = await fetchBarDetail(barId);
      setBar(data);

      // Set the header title to the bar name
      navigation.setOptions({ title: data.name });
    } catch (err: any) {
      setError(err.message || "Failed to load bar details");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [barId, navigation]);

  // Fetch on mount
  useEffect(() => {
    loadBarDetail();
  }, [loadBarDetail]);

  // Pull-to-refresh handler
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadBarDetail();
  }, [loadBarDetail]);

  // ── Helpers ────────────────────────────────────────────────────────

  const formatLastUpdated = (timestamp: string | null): string => {
    if (!timestamp) return "Never";
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "Unknown";
    }
  };

  // ── Loading state ──────────────────────────────────────────────────
  if (loading) {
    return <LoadingState message="Loading details..." />;
  }

  // ── Error state ────────────────────────────────────────────────────
  if (error || !bar) {
    return (
      <ErrorState
        title="Couldn't load bar"
        message={error || "Bar not found"}
        onRetry={loadBarDetail}
      />
    );
  }

  // ── Main detail UI ─────────────────────────────────────────────────
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.accent}
        />
      }
    >
      {/* Hero image */}
      {bar.image_url && (
        <Image source={{ uri: bar.image_url }} style={styles.heroImage} />
      )}

      {/* Header section */}
      <View style={styles.headerSection}>
        <Text style={styles.barName}>{bar.name}</Text>

        {/* Wait time badge (large) */}
        <View
          style={[
            styles.waitBadgeLarge,
            { backgroundColor: getWaitTimeColor(bar.current_wait_time) },
          ]}
        >
          <Text style={styles.waitBadgeLargeText}>
            {formatWaitTime(bar.current_wait_time)}
          </Text>
          <Text style={styles.waitBadgeLabel}>current wait</Text>
        </View>
      </View>

      {/* ── Info section ────────────────────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Location</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Address</Text>
          <Text style={styles.infoValue}>{bar.address}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>City</Text>
          <Text style={styles.infoValue}>
            {bar.city}, {bar.state}
          </Text>
        </View>

        <View style={[styles.infoRow, styles.infoRowLast]}>
          <Text style={styles.infoLabel}>Zip</Text>
          <Text style={styles.infoValue}>{bar.zip_code}</Text>
        </View>
      </View>

      {/* ── Stats section ───────────────────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Stats</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{bar.report_count}</Text>
            <Text style={styles.statLabel}>Reports</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {formatLastUpdated(bar.last_updated)}
            </Text>
            <Text style={styles.statLabel}>Last Updated</Text>
          </View>
        </View>
      </View>

      {/* ── Recent reports placeholder ──────────────────────────────── */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Reports</Text>
        <View style={styles.placeholderCard}>
          <Text style={styles.placeholderEmoji}>📋</Text>
          <Text style={styles.placeholderText}>
            Report history coming soon
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // Hero image
  heroImage: {
    width: "100%",
    height: 200,
    backgroundColor: colors.border,
  },

  // Header
  headerSection: {
    alignItems: "center",
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  barName: {
    fontSize: fontSizes.title,
    fontWeight: "800",
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: spacing.lg,
  },

  // Large wait time badge
  waitBadgeLarge: {
    borderRadius: radii.xl,
    paddingHorizontal: 28,
    paddingVertical: spacing.lg,
    alignItems: "center",
    minWidth: 140,
  },
  waitBadgeLargeText: {
    fontSize: fontSizes.hero,
    fontWeight: "800",
    color: colors.textPrimary,
  },
  waitBadgeLabel: {
    fontSize: fontSizes.xs,
    fontWeight: "500",
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // Reusable section card
  section: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    fontSize: fontSizes.md,
    fontWeight: "700",
    color: colors.accent,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: spacing.md,
  },

  // Info rows
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoRowLast: {
    borderBottomWidth: 0,
  },
  infoLabel: {
    fontSize: fontSizes.body,
    color: colors.textMuted,
  },
  infoValue: {
    fontSize: fontSizes.body,
    color: colors.textPrimary,
    fontWeight: "500",
    flexShrink: 1,
    textAlign: "right",
    marginLeft: spacing.lg,
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statCard: {
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  statNumber: {
    fontSize: fontSizes.stat,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },

  // Placeholder
  placeholderCard: {
    alignItems: "center",
    paddingVertical: spacing.xxl,
  },
  placeholderEmoji: {
    fontSize: fontSizes.emoji,
    marginBottom: spacing.sm,
  },
  placeholderText: {
    fontSize: fontSizes.body,
    color: colors.textMuted,
  },
});
