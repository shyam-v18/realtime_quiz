#!/usr/bin/env bash
# scripts/smoke.sh — auth + role-gate smoke test
# Run:  bash scripts/smoke.sh
# Env:  BASE_URL (default http://localhost:5000)
#       ADMIN_PASSWORD (default SuperSecretAdminPass123)

set -euo pipefail

BASE="${BASE_URL:-http://localhost:5000}"
ADMIN_PASS="${ADMIN_PASSWORD:-SuperSecretAdminPass123}"

ok()   { printf "  \033[32m✔\033[0m %s\n" "$1"; }
fail() { printf "  \033[31m✘\033[0m %s\n" "$1"; exit 1; }

json_get() { grep -o "\"$1\":\"[^\"]*" | head -1 | cut -d'"' -f4; }
http_code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }

echo "→ Health"
curl -sf "$BASE/api/health" >/dev/null && ok "server up" || fail "server not reachable"

echo "→ Admin login (correct password)"
ADMIN_TOKEN=$(curl -s -X POST "$BASE/api/auth/login" \
  -H 'Content-Type: application/json' \
  -d "{\"username\":\"smoke@admin\",\"password\":\"$ADMIN_PASS\"}" | json_get token)
[ -n "$ADMIN_TOKEN" ] && ok "admin token issued" || fail "admin login failed"

echo "→ Admin login (wrong password)"
CODE=$(http_code -X POST "$BASE/api/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"username":"smoke@admin","password":"wrong"}')
[ "$CODE" = "401" ] && ok "wrong password rejected (401)" || fail "expected 401 got $CODE"

echo "→ Student login"
STUDENT_TOKEN=$(curl -s -X POST "$BASE/api/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"username":"smoke@dsc"}' | json_get token)
[ -n "$STUDENT_TOKEN" ] && ok "student token issued" || fail "student login failed"

echo "→ Invalid username format"
CODE=$(http_code -X POST "$BASE/api/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"username":"nobody@nowhere"}')
[ "$CODE" = "400" ] && ok "invalid format rejected (400)" || fail "expected 400 got $CODE"

echo "→ Admin JWT → /admin-ping"
CODE=$(http_code "$BASE/api/auth/admin-ping" -H "Authorization: Bearer $ADMIN_TOKEN")
[ "$CODE" = "200" ] && ok "admin allowed (200)" || fail "expected 200 got $CODE"

echo "→ Student JWT → /admin-ping (must be 403)"
CODE=$(http_code "$BASE/api/auth/admin-ping" -H "Authorization: Bearer $STUDENT_TOKEN")
[ "$CODE" = "403" ] && ok "student blocked (403)" || fail "expected 403 got $CODE"

echo "→ Tampered JWT → /admin-ping (must be 401)"
IFS='.' read -r H P S <<< "$STUDENT_TOKEN"
TAMPERED="${H}.${P%?}A.${S}"
CODE=$(http_code "$BASE/api/auth/admin-ping" -H "Authorization: Bearer $TAMPERED")
[ "$CODE" = "401" ] && ok "tampered token rejected (401)" || fail "expected 401 got $CODE"

echo
echo "✅ All smoke tests passed"