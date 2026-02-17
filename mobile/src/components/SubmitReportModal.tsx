/**
 * SubmitReportModal.tsx — Modal for submitting a wait time report.
 *
 * Features:
 * - Input field for wait time in minutes
 * - Error handling and validation
 * - Loading state while submitting
 * - Cancel and Submit buttons
 */

import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { colors } from "../theme/colors";
import { spacing, radii, fontSizes } from "../theme/spacing";

interface SubmitReportModalProps {
  visible: boolean;
  barName: string;
  onClose: () => void;
  onSubmit: (waitTimeMinutes: number) => Promise<void>;
}

export default function SubmitReportModal({
  visible,
  barName,
  onClose,
  onSubmit,
}: SubmitReportModalProps) {
  const [waitTime, setWaitTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!waitTime.trim()) {
      setError("Please enter a wait time");
      return;
    }

    const minutes = parseInt(waitTime, 10);
    if (isNaN(minutes) || minutes <= 0) {
      setError("Wait time must be a positive number");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await onSubmit(minutes);
      setWaitTime("");
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to submit report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Report Wait Time</Text>
          <Text style={styles.subtitle}>{barName}</Text>

          <TextInput
            style={styles.input}
            placeholder="Wait time (minutes)"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            value={waitTime}
            onChangeText={setWaitTime}
            editable={!loading}
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.submitButton]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.submitButtonText}>Submit</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.xl,
    width: "80%",
    maxWidth: 300,
  },
  title: {
    fontSize: fontSizes.lg,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSizes.body,
    color: colors.textMuted,
    marginBottom: spacing.lg,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
    fontSize: fontSizes.body,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  error: {
    color: "#ef4444",
    fontSize: fontSizes.sm,
    marginBottom: spacing.md,
  },
  buttonRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  button: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: colors.border,
  },
  cancelButtonText: {
    color: colors.textPrimary,
    fontWeight: "600",
  },
  submitButton: {
    backgroundColor: colors.accent,
  },
  submitButtonText: {
    color: "white",
    fontWeight: "600",
  },
});
