/**
 * config.ts — Environment configuration for the BarLine mobile app.
 *
 * Controls the API base URL used by the API client.
 *
 * How to choose the right URL:
 *
 *   ┌──────────────────────────┬────────────────────────────────┐
 *   │ Running on               │ BASE_URL                       │
 *   ├──────────────────────────┼────────────────────────────────┤
 *   │ iOS Simulator            │ http://localhost:8000           │
 *   │ Android Emulator         │ http://10.0.2.2:8000           │
 *   │ Expo Go (physical phone) │ http://192.168.x.x:8000        │
 *   └──────────────────────────┴────────────────────────────────┘
 *
 * For Expo Go on a physical device, replace with your machine's LAN IP.
 * Find it with:  ipconfig getifaddr en0  (macOS)
 */

import { Platform } from "react-native";

// ── Base URL ───────────────────────────────────────────────────────────
// Android emulators use 10.0.2.2 to reach the host machine's localhost.
// Everything else (iOS simulator, web, physical device) uses localhost
// by default — override for physical devices.

const LAN_IP = "10.5.149.22"; // Your Mac's LAN IP (from Expo output)
const LOCALHOST = Platform.OS === "android" ? "10.0.2.2" : LAN_IP;

/**
 * The base URL for the BarLine API.
 *
 * Physical devices (Expo Go) need the LAN IP since "localhost"
 * refers to the phone itself. Update LAN_IP above if your
 * network address changes.
 */
export const BASE_URL = `http://${LOCALHOST}:8000`;

// ── Request Config ─────────────────────────────────────────────────────

/** Default timeout for API requests (in milliseconds) */
export const REQUEST_TIMEOUT_MS = 10_000; // 10 seconds
