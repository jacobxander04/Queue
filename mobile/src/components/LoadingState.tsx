/**
 * LoadingState.tsx — Full-screen loading indicator.
 *
 * Shows a centered spinner with an optional message.
 * Used as a placeholder while screens fetch data.
 */

import React from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { colors } from "../theme/colors";
import { spacing, fontSizes } from "../theme/spacing";

interface LoadingStateProps {
  /** Message shown below the spinner (default: "Loading...") */
  message?: string;
}

export default function LoadingState({
  message = "Loading...",
}: LoadingStateProps) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.accent} />
      <Text style={styles.text}>{message}</Text>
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
  text: {
    marginTop: spacing.md,
    fontSize: fontSizes.lg,
    color: colors.textSecondary,
  },
});
