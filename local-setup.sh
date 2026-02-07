#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────────
# local-setup.sh — One-command launcher for the BarLine dev stack
#
# Usage:
#   ./local-setup.sh local        # spin up backend + mobile frontend
#   ./local-setup.sh local --skip-install   # skip dependency installs
# ──────────────────────────────────────────────────────────────────
set -euo pipefail

# ── Paths ────────────────────────────────────────────────────────
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
MOBILE_DIR="$ROOT_DIR/mobile"
VENV_DIR="$ROOT_DIR/myenv"
CONFIG_TS="$MOBILE_DIR/src/services/config.ts"

# ── Colors ───────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

info()  { echo -e "${CYAN}▸${NC} $*"; }
ok()    { echo -e "${GREEN}✔${NC} $*"; }
warn()  { echo -e "${YELLOW}⚠${NC} $*"; }
fail()  { echo -e "${RED}✖${NC} $*"; exit 1; }
header(){ echo -e "\n${BOLD}═══ $* ═══${NC}"; }

# ── Trap: clean up background processes on exit ──────────────────
BACKEND_PID=""
cleanup() {
    echo ""
    header "Shutting down"
    if [[ -n "$BACKEND_PID" ]] && kill -0 "$BACKEND_PID" 2>/dev/null; then
        info "Stopping backend (PID $BACKEND_PID)..."
        kill "$BACKEND_PID" 2>/dev/null || true
        wait "$BACKEND_PID" 2>/dev/null || true
        ok "Backend stopped"
    fi
    ok "All clean. See you next time! 🍻"
}
trap cleanup EXIT INT TERM

# ── Arg parsing ──────────────────────────────────────────────────
MODE="${1:-}"
SKIP_INSTALL=false
for arg in "$@"; do
    [[ "$arg" == "--skip-install" ]] && SKIP_INSTALL=true
done

if [[ "$MODE" != "local" ]]; then
    echo -e "${BOLD}BarLine Local Setup${NC}"
    echo ""
    echo "Usage:  ./local-setup.sh local [--skip-install]"
    echo ""
    echo "  local            Start the backend API + Expo mobile frontend"
    echo "  --skip-install   Skip pip install & npm install (faster restarts)"
    exit 0
fi

# ── Detect LAN IP ────────────────────────────────────────────────
header "Detecting LAN IP"
LAN_IP=$(ipconfig getifaddr en0 2>/dev/null || true)
if [[ -z "$LAN_IP" ]]; then
    LAN_IP=$(ipconfig getifaddr en1 2>/dev/null || true)
fi
if [[ -z "$LAN_IP" ]]; then
    warn "Could not detect LAN IP — falling back to localhost"
    warn "Expo Go on a physical device will NOT be able to reach the API"
    LAN_IP="localhost"
fi
ok "LAN IP: $LAN_IP"

# ── Patch mobile config.ts with current LAN IP ──────────────────
header "Configuring mobile API target"
if [[ -f "$CONFIG_TS" ]]; then
    # Replace the LAN_IP line regardless of its current value
    sed -i '' "s|const LAN_IP = \".*\";|const LAN_IP = \"$LAN_IP\";|" "$CONFIG_TS"
    ok "Set LAN_IP = \"$LAN_IP\" in config.ts"
else
    warn "config.ts not found at $CONFIG_TS — skipping IP patch"
fi

# ── Python virtual env ───────────────────────────────────────────
header "Setting up Python backend"
if [[ ! -d "$VENV_DIR" ]]; then
    info "Creating virtual environment..."
    python3 -m venv "$VENV_DIR"
    ok "Virtual environment created at $VENV_DIR"
fi

# Activate venv
source "$VENV_DIR/bin/activate"
ok "Activated venv ($(python3 --version))"

if [[ "$SKIP_INSTALL" == false ]]; then
    info "Installing Python dependencies..."
    pip install -q -r "$ROOT_DIR/requirements.txt"
    ok "Python dependencies installed"
else
    info "Skipping pip install (--skip-install)"
fi

# ── Node / Expo dependencies ─────────────────────────────────────
header "Setting up Expo frontend"
if ! command -v node &>/dev/null; then
    fail "Node.js is not installed. Install it from https://nodejs.org"
fi
ok "Node $(node --version)"

if [[ "$SKIP_INSTALL" == false ]]; then
    if [[ ! -d "$MOBILE_DIR/node_modules" ]]; then
        info "Installing npm dependencies (first run)..."
        (cd "$MOBILE_DIR" && npm install)
    else
        info "Checking npm dependencies..."
        (cd "$MOBILE_DIR" && npm install --prefer-offline --no-audit --no-fund 2>/dev/null)
    fi
    ok "npm dependencies ready"
else
    info "Skipping npm install (--skip-install)"
fi

# ── Kill anything already on our ports ───────────────────────────
header "Checking ports"
for PORT in 8000 8081; do
    PID=$(lsof -ti:"$PORT" 2>/dev/null || true)
    if [[ -n "$PID" ]]; then
        warn "Port $PORT in use (PID $PID) — killing it"
        kill -9 $PID 2>/dev/null || true
        sleep 0.5
    fi
done
ok "Ports 8000 and 8081 are free"

# ── Start backend ────────────────────────────────────────────────
header "Starting backend"
info "uvicorn backend.main:app --host 0.0.0.0 --port 8000"

(cd "$ROOT_DIR" && uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload --reload-dir backend) &
BACKEND_PID=$!

# Wait for backend to be ready
info "Waiting for backend..."
for i in $(seq 1 20); do
    if curl -sf http://127.0.0.1:8000/ >/dev/null 2>&1; then
        break
    fi
    sleep 0.5
done

if curl -sf http://127.0.0.1:8000/ >/dev/null 2>&1; then
    ok "Backend running at http://$LAN_IP:8000"
else
    warn "Backend may not be ready yet — check logs above"
fi

# ── Start Expo ───────────────────────────────────────────────────
header "Starting Expo dev server"
echo ""
info "Backend API: http://$LAN_IP:8000"
info "Scan the QR code below with Expo Go"
echo ""

cd "$MOBILE_DIR" && npx expo start --clear
