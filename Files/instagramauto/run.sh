#!/bin/bash
# ─────────────────────────────────────────
#  Run: ./run.sh
#  Generates slides and opens output folder
# ─────────────────────────────────────────

DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"

# Load .env
export $(grep -v '^#' .env | grep -v '^$' | xargs)

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Instagram Auto — Content Generator"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

python3 scripts/full_test.py
