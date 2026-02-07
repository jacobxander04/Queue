/**
 * HomeScreen.tsx — Main screen showing a scrollable list of Charleston bars.
 *
 * Features:
 * - Fetches bars from the API on mount
 * - Search bar for client-side filtering by name or address
 * - Pull-to-refresh to re-fetch data
 * - Loading spinner while fetching (LoadingState component)
 * - Friendly error state with retry (ErrorState component)
 * - Tapping a BarCard navigates to BarDetailScreen
 */

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import { BarDetail } from "../types/models";
import { fetchBars } from "../services/api";
import BarCard from "../components/BarCard";
import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";
import { colors } from "../theme/colors";
import { spacing, radii, fontSizes } from "../theme/spacing";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export default function HomeScreen({ navigation }: Props) {
  // ── State ──────────────────────────────────────────────────────────
  const [bars, setBars] = useState<BarDetail[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Data fetching ──────────────────────────────────────────────────
  const loadBars = useCallback(async () => {
    try {
      setError(null);

      // Fetch real data from the backend
      const response = await fetchBars();
      setBars(response.bars);
    } catch (err: any) {
      setError(err.message || "Failed to load bars");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Fetch on mount
  useEffect(() => {
    loadBars();
  }, [loadBars]);

  // Pull-to-refresh handler
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadBars();
  }, [loadBars]);

  // ── Client-side search filter ──────────────────────────────────────
  const filteredBars = bars.filter((bar) => {
    const query = searchQuery.toLowerCase();
    return (
      bar.name.toLowerCase().includes(query) ||
      bar.address.toLowerCase().includes(query) ||
      bar.city.toLowerCase().includes(query)
    );
  });

  // ── Navigate to detail screen ──────────────────────────────────────
  const handleBarPress = (barId: string) => {
    navigation.navigate("BarDetail", { barId });
  };

  // ── Loading state ──────────────────────────────────────────────────
  if (loading) {
    return <LoadingState message="Loading bars..." />;
  }

  // ── Error state ────────────────────────────────────────────────────
  if (error) {
    return <ErrorState message={error} onRetry={loadBars} />;
  }

  // ── Main list UI ───────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      {/* Search input */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search bars..."
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>

      {/* Bar list */}
      <FlatList
        data={filteredBars}
        keyExtractor={(item) => item.bar_id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
          />
        }
        renderItem={({ item }) => (
          <BarCard bar={item} onPress={handleBarPress} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyText}>
              {searchQuery
                ? `No bars matching "${searchQuery}"`
                : "No bars available"}
            </Text>
          </View>
        }
      />
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  // Search
  searchContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  searchInput: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: fontSizes.lg,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
  },

  // List
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },

  // Empty state
  emptyContainer: {
    alignItems: "center",
    paddingTop: 64,
  },
  emptyEmoji: {
    fontSize: fontSizes.jumboEmoji,
    marginBottom: spacing.md,
  },
  emptyText: {
    fontSize: fontSizes.lg,
    color: colors.textMuted,
    textAlign: "center",
  },
});
