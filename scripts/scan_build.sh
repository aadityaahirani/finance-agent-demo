#!/usr/bin/env bash
# Post-build security scan: ensures no credentials or backend URLs leak into the production bundle.
# Usage: ./scripts/scan_build.sh [dist_dir]
# Exit code 0 = clean, 1 = credentials found

set -euo pipefail

DIST_DIR="${1:-frontend/dist}"

if [ ! -d "$DIST_DIR" ]; then
  echo "ERROR: Build directory '$DIST_DIR' not found. Run 'npm run build' first."
  exit 1
fi

echo "Scanning $DIST_DIR for credential patterns..."

PATTERNS=(
  # API keys
  'supabase_anon_key'
  'supabase_service_role_key'
  'finnhub_api_key'
  'anthropic_api_key'
  'gemini_api_key'
  'smtp_app_password'
  'SUPABASE_URL'
  'SUPABASE_ANON_KEY'
  'SUPABASE_SERVICE_ROLE_KEY'
  'FINNHUB_API_KEY'
  'ANTHROPIC_API_KEY'
  'GEMINI_API_KEY'
  # Common API key patterns
  'sk-ant-'
  'AIzaSy'
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9'
  # Backend URLs (should not appear in demo build)
  'localhost:8000'
  'VITE_API_BASE_URL'
)

FOUND=0

for pattern in "${PATTERNS[@]}"; do
  if grep -r --include='*.js' --include='*.html' --include='*.css' -l "$pattern" "$DIST_DIR" 2>/dev/null; then
    echo "FAIL: Found '$pattern' in build output"
    FOUND=1
  fi
done

if [ "$FOUND" -eq 1 ]; then
  echo ""
  echo "SECURITY CHECK FAILED: Credentials or backend URLs found in build output."
  echo "The demo build must not contain any API keys or backend references."
  exit 1
fi

echo "OK: No credentials or backend URLs found in build output."
exit 0
