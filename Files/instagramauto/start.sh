#!/bin/bash
# ─────────────────────────────────────────────────────
#  Instagram Auto — Local n8n Launcher
#  Usage: ./start.sh
# ─────────────────────────────────────────────────────

set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║     Instagram Auto — n8n Local Setup         ║"
echo "╚══════════════════════════════════════════════╝"
echo ""

# ── Check for .env ────────────────────────────────────
if [ ! -f "$DIR/.env" ]; then
  echo "⚠️  .env file not found. Copying from .env.example ..."
  cp "$DIR/.env.example" "$DIR/.env"
  echo "✏️  Please edit .env and add your API keys, then run ./start.sh again."
  echo ""
  open "$DIR/.env" 2>/dev/null || echo "Open .env in your editor."
  exit 1
fi

# ── Load .env ─────────────────────────────────────────
export $(grep -v '^#' "$DIR/.env" | xargs)

# ── Set n8n env vars ──────────────────────────────────
export N8N_BASIC_AUTH_ACTIVE=false
export N8N_PORT=${N8N_PORT:-5678}
export N8N_PROTOCOL=http
export N8N_HOST=localhost
export N8N_USER_FOLDER="$DIR/.n8n"
export EXECUTIONS_PROCESS=main

# Pass custom vars into n8n
export N8N_VARIABLES_ENABLED=true
export N8N_RUNNERS_ENABLED=true

echo "Starting n8n on http://localhost:$N8N_PORT"
echo ""
echo "After n8n opens:"
echo "  1. Import workflow:  workflow/instagram_workflow.json"
echo "  2. Add credentials:  Google Sheets OAuth2 + Gemini API key"
echo "  3. Set variables:    GOOGLE_SHEET_ID, BRAND_NAME, INSTAGRAM_ACCOUNT_ID, INSTAGRAM_ACCESS_TOKEN, NGROK_URL"
echo "  4. Activate workflow"
echo ""

# Open browser after short delay
(sleep 4 && open "http://localhost:$N8N_PORT") &

# Start n8n
n8n start
