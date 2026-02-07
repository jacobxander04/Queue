/**
 * AppNavigator.tsx — Stack navigator for the BarLine app.
 *
 * Defines two screens:
 *   1. Home   — scrollable list of bars (HomeScreen)
 *   2. Detail — full bar info view   (BarDetailScreen)
 *
 * Navigation passes `barId` from Home → Detail.
 */

import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "../screens/HomeScreen";
import BarDetailScreen from "../screens/BarDetailScreen";
import { colors } from "../theme/colors";

// Define the param types for each screen in our stack
export type RootStackParamList = {
  Home: undefined;
  BarDetail: { barId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.header },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      {/* Home — bar list */}
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "Charleston Bar Lines" }}
      />

      {/* Detail — single bar view (title set dynamically on load) */}
      <Stack.Screen
        name="BarDetail"
        component={BarDetailScreen}
        options={{ title: "Loading..." }}
      />
    </Stack.Navigator>
  );
}
