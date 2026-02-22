/**
 * api.ts — API client for the BarLine backend.
 *
 * Provides typed functions for each endpoint:
 *   - fetchBars()          → GET /bars
 *   - fetchBarDetail(id)   → GET /bars/{bar_id}
 *
 * Features:
 *   - Configurable base URL (see config.ts)
 *   - Request timeout via AbortController
 *   - User-friendly error messages
 *   - Typed return values matching backend models
 */

import { BASE_URL, REQUEST_TIMEOUT_MS } from "./config";
import { BarsListResponse, BarDetail, WaitTimeReport } from "../types/models";

// ── Internal helpers ───────────────────────────────────────────────────

/**
 * Wraps fetch() with a timeout using AbortController.
 * Throws a friendly error if the request takes too long or fails.
 */
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs: number = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } catch (error: any) {
    console.error("[API] Fetch error:", error.name, error.message, JSON.stringify(error));
    // Distinguish between timeout and network errors
    if (error.name === "AbortError") {
      throw new Error("Request timed out — is the backend running?");
    }
    throw new Error(
      `Network error — ${error.message || "check your connection and make sure the backend is running."}`
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Parse the response body and throw a descriptive error for non-2xx codes.
 */
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    // Try to extract the error detail from the backend's ErrorResponse
    let message = `Server error (${response.status})`;
    try {
      const body = await response.json();
      if (body.detail) {
        message = body.detail;
      }
    } catch {
      // Body wasn't JSON — use the generic message
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}


// ── Public API functions ───────────────────────────────────────────────

/**
 * Fetch all bars with their current wait time info.
 *
 * Calls: GET /bars
 * Returns: { bars: BarDetail[], total_count: number }
 */
export async function fetchBars(): Promise<BarsListResponse> {
  const url = `${BASE_URL}/bars`;
  console.log(`[API] GET ${url}`);

  const response = await fetchWithTimeout(url);
  return handleResponse<BarsListResponse>(response);
}

/**
 * Fetch detailed info for a single bar.
 *
 * Calls: GET /bars/{barId}
 * Returns: BarDetail
 */
export async function fetchBarDetail(barId: string): Promise<BarDetail> {
  const url = `${BASE_URL}/bars/${encodeURIComponent(barId)}`;
  console.log(`[API] GET ${url}`);

  const response = await fetchWithTimeout(url);
  return handleResponse<BarDetail>(response);
}

/**
 * Submit a wait time report for a bar.
 *
 * Calls: POST /bars/{barId}/report
 * Returns: WaitTimeReport
 */
export async function submitWaitTimeReport(
  barId: string,
  waitTimeMinutes: number
): Promise<WaitTimeReport> {
  const url = `${BASE_URL}/bars/${encodeURIComponent(barId)}/report`;
  console.log(`[API] POST ${url}`, { wait_time_minutes: waitTimeMinutes });

  const response = await fetchWithTimeout(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      bar_id: barId,
      wait_time_minutes: waitTimeMinutes,
    }),
  });

  return handleResponse<WaitTimeReport>(response);
}

