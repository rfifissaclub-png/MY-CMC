#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:8090}"
EMAIL="${CMC_EMAIL:-admin@cmc.local}"
PASSWORD="${CMC_PASSWORD:-password}"

tmp_login="$(mktemp)"
tmp_me="$(mktemp)"
tmp_users="$(mktemp)"
tmp_roles="$(mktemp)"
tmp_announcements="$(mktemp)"
tmp_dash="$(mktemp)"
tmp_logout="$(mktemp)"
trap 'rm -f "$tmp_login" "$tmp_me" "$tmp_users" "$tmp_roles" "$tmp_announcements" "$tmp_dash" "$tmp_logout"' EXIT

echo "[1/7] Login..."
login_code="$(curl -sS -o "$tmp_login" -w "%{http_code}" \
  -X POST "$BASE_URL/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")"

if [[ "$login_code" != "200" ]]; then
  echo "Login failed (HTTP $login_code):"
  cat "$tmp_login"
  exit 1
fi

TOKEN="$(sed -n 's/.*"token":"\([^"]*\)".*/\1/p' "$tmp_login")"
if [[ -z "$TOKEN" ]]; then
  echo "Could not parse token from login response:"
  cat "$tmp_login"
  exit 1
fi
echo "OK"

auth_header=("Authorization: Bearer $TOKEN")

echo "[2/7] Auth me..."
me_code="$(curl -sS -o "$tmp_me" -w "%{http_code}" \
  "$BASE_URL/api/v1/auth/me" -H "Accept: application/json" -H "${auth_header[0]}")"
[[ "$me_code" == "200" ]] || { echo "auth/me failed (HTTP $me_code)"; cat "$tmp_me"; exit 1; }
echo "OK"

echo "[3/7] Users list..."
users_code="$(curl -sS -o "$tmp_users" -w "%{http_code}" \
  "$BASE_URL/api/v1/users" -H "Accept: application/json" -H "${auth_header[0]}")"
[[ "$users_code" == "200" ]] || { echo "users failed (HTTP $users_code)"; cat "$tmp_users"; exit 1; }
echo "OK"

echo "[4/7] Roles list..."
roles_code="$(curl -sS -o "$tmp_roles" -w "%{http_code}" \
  "$BASE_URL/api/v1/roles" -H "Accept: application/json" -H "${auth_header[0]}")"
[[ "$roles_code" == "200" ]] || { echo "roles failed (HTTP $roles_code)"; cat "$tmp_roles"; exit 1; }
echo "OK"

echo "[5/7] Announcements targeted..."
announcements_code="$(curl -sS -o "$tmp_announcements" -w "%{http_code}" \
  "$BASE_URL/api/v1/announcements/targeted" -H "Accept: application/json" -H "${auth_header[0]}")"
[[ "$announcements_code" == "200" ]] || { echo "announcements failed (HTTP $announcements_code)"; cat "$tmp_announcements"; exit 1; }
echo "OK"

echo "[6/7] Dashboard admin..."
dash_code="$(curl -sS -o "$tmp_dash" -w "%{http_code}" \
  "$BASE_URL/api/v1/dashboards/admin" -H "Accept: application/json" -H "${auth_header[0]}")"
[[ "$dash_code" == "200" ]] || { echo "dashboard failed (HTTP $dash_code)"; cat "$tmp_dash"; exit 1; }
echo "OK"

echo "[7/7] Logout..."
logout_code="$(curl -sS -o "$tmp_logout" -w "%{http_code}" \
  -X POST "$BASE_URL/api/v1/auth/logout" \
  -H "Accept: application/json" \
  -H "${auth_header[0]}")"
[[ "$logout_code" == "200" ]] || { echo "logout failed (HTTP $logout_code)"; cat "$tmp_logout"; exit 1; }
echo "OK"

echo "Smoke test passed."
