/**
 * models.ts — TypeScript interfaces for BarLine data.
 *
 * These mirror the Pydantic models defined in backend/models.py.
 * Keep them in sync whenever backend response shapes change.
 */

// ── Bar Models ─────────────────────────────────────────────────────────

/** Core bar info (matches backend `Bar` model) */
export interface Bar {
  bar_id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  zip_code: string;
  image_url: string;
}

/** Extended bar info with computed wait time data (matches backend `BarDetail`) */
export interface BarDetail extends Bar {
  current_wait_time: number | null;
  report_count: number;
  last_updated: string | null; // ISO 8601 timestamp
}

// ── API Response Models ────────────────────────────────────────────────

/** Response from GET /bars (matches backend `BarsListResponse`) */
export interface BarsListResponse {
  bars: BarDetail[];
  total_count: number;
}

// ── Wait Time Report Models (for future use) ───────────────────────────

/** Request body for POST /bars/{bar_id}/reports */
export interface WaitTimeReportRequest {
  bar_id: string;
  wait_time_minutes: number;
}

/** Full report object returned by the API */
export interface WaitTimeReport extends WaitTimeReportRequest {
  report_id: string;
  timestamp: string; // ISO 8601
  accuracy_votes: number;
}

// ── Error Model ────────────────────────────────────────────────────────

/** Standard error shape from the API */
export interface ApiError {
  detail: string;
  status_code: number;
}
