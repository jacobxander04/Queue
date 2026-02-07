/**
 * ErrorState.tsx — Full-screen error message with a retry button.
 *
 * Shows a sad emoji, a title, the error message, and a "Try Again" button.
 * Used when API calls fail or data can't be loaded.
 */

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { spacing, radii, fontSizes } from "../theme/spacing";

interface ErrorStateProps {
  /** Short title (default: "Something went wrong") */
  title?: string;
  /** Detailed error message */
  message: string;
  /** Called when the user presses "Try Again" */
  onRetry: () => void;
}

export default function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>😕</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      <TouchableOpacity style={styles.button} onPress={onRetry}>
        <Text style={styles.buttonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xxxl,
  },
  emoji: {
    fontSize: fontSizes.jumboEmoji,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: fontSizes.xxl,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  message: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: spacing.xxl,
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.md,
  },
  buttonText: {
    color: colors.textPrimary,
    fontSize: fontSizes.lg,
    fontWeight: "600",
  },
});
