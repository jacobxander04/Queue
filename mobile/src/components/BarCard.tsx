/**
 * BarCard.tsx — A single bar card for the home screen list.
 *
 * Displays:
 *   - Bar name (primary text)
 *   - Street address (secondary)
 *   - City + state (muted)
 *   - Color-coded wait time badge (green / amber / red / gray)
 *
 * Props:
 *   - bar: BarDetail object
 *   - onPress: callback when the card is tapped
 */

import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import { BarDetail } from "../types/models";
import { colors, getWaitTimeColor, formatWaitTime } from "../theme/colors";
import { spacing, radii, fontSizes } from "../theme/spacing";

interface BarCardProps {
  bar: BarDetail;
  onPress: (barId: string) => void;
}

export default function BarCard({ bar, onPress }: BarCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => onPress(bar.bar_id)}
    >
      {bar.image_url && (
        <Image source={{ uri: bar.image_url }} style={styles.thumbnail} />
      )}

      <View style={styles.cardBody}>
        <Text style={styles.cardName}>{bar.name}</Text>
        <Text style={styles.cardAddress}>{bar.address}</Text>
        <Text style={styles.cardCity}>
          {bar.city}, {bar.state}
        </Text>
      </View>

      {/* Right side — wait time pill */}
      <View
        style={[
          styles.waitBadge,
          { backgroundColor: getWaitTimeColor(bar.current_wait_time) },
        ]}
      >
        <Text style={styles.waitBadgeText}>
          {formatWaitTime(bar.current_wait_time)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: radii.md,
    marginRight: spacing.md,
    backgroundColor: colors.border,
  },
  cardBody: {
    flex: 1,
    marginRight: spacing.md,
  },
  cardName: {
    fontSize: fontSizes.xl,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  cardAddress: {
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  cardCity: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
  },
  waitBadge: {
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minWidth: 72,
    alignItems: "center",
  },
  waitBadgeText: {
    fontSize: fontSizes.sm,
    fontWeight: "700",
    color: colors.textPrimary,
  },
});
