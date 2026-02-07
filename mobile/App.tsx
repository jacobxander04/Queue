/**
 * App.tsx — Root entry point for the BarLine Expo app.
 *
 * Wraps the entire app in React Navigation's NavigationContainer
 * and renders our stack navigator. The StatusBar is set to light
 * to match the dark header theme.
 */

import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import AppNavigator from "./src/navigation/AppNavigator";

export default function App() {
  return (
    <NavigationContainer>
      {/* Light status bar text for dark header backgrounds */}
      <StatusBar style="light" />
      <AppNavigator />
    </NavigationContainer>
  );
}
