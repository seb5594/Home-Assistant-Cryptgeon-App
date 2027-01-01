#!/bin/sh
# The shared engine runs this test in a disposable container without s6 as PID 1.
# Start the existing service scripts with synthetic, empty application state.
set -eu

fixture=$(mktemp -d)
supervisor_pid=
valkey_pid=
app_pid=
nginx_pid=
cleanup() {
    for pid in "$nginx_pid" "$app_pid" "$valkey_pid" "$supervisor_pid"; do
        if [ -n "$pid" ]; then
            kill "$pid" 2>/dev/null || true
            wait "$pid" 2>/dev/null || true
        fi
    done
    rm -rf -- "$fixture"
}
trap cleanup EXIT

mkdir -p /data
cat > /data/options.json <<'JSON'
{
  "public_url": "",
  "size_limit": "4 MiB",
  "max_views": 100,
  "max_expiration": 360,
  "allow_advanced": true,
  "allow_files": true,
  "id_length": 32,
  "verbosity": "warn",
  "cache_prefix": "ci-smoke:",
  "cache_max_memory": "64mb",
  "extra_size_limit": 512,
  "imprint_url": "",
  "imprint_html": "",
  "theme": {
    "image": "",
    "text": "",
    "page_title": "",
    "favicon": "",
    "new_note_notice": true,
    "home_link": true
  }
}
JSON

# Bashio 0.20 obtains app config from the Supervisor API, not from disk.
# Serve only the expected read-only response using a separate loopback listener.
# The mock has no real token, no published port, and no other API routes.
response=$(jq -c '{result:"ok",data:.}' /data/options.json)
cat > "$fixture/supervisor.conf" <<CONF
pid $fixture/supervisor.pid;
error_log stderr;
worker_processes 1;
events {}
http {
    access_log off;
    server {
        listen 127.0.0.1:18080;
        location = /addons/self/options/config {
            default_type application/json;
            return 200 '$response';
        }
        location / { return 404; }
    }
}
CONF
nginx -c "$fixture/supervisor.conf" -g 'daemon off;' >"$fixture/supervisor.log" 2>&1 &
supervisor_pid=$!
export SUPERVISOR_API=http://127.0.0.1:18080
unset SUPERVISOR_SOCKET SUPERVISOR_TOKEN
export CACHE_DIR="$fixture/bashio-cache"
attempt=0
until curl --max-time 2 -fsS "$SUPERVISOR_API/addons/self/options/config" >"$fixture/response.json" 2>/dev/null; do
    attempt=$((attempt + 1))
    if [ "$attempt" -ge 15 ] || ! kill -0 "$supervisor_pid" 2>/dev/null; then
        cat "$fixture/supervisor.log" >&2
        exit 1
    fi
    sleep 1
done
jq -e --slurpfile options /data/options.json '.result == "ok" and .data == $options[0]' "$fixture/response.json" >/dev/null

# Invoke bashio explicitly because the engine overrides the s6 entrypoint.
bashio /etc/s6-overlay/s6-rc.d/valkey/run >"$fixture/valkey.log" 2>&1 &
valkey_pid=$!
bashio /etc/s6-overlay/s6-rc.d/cryptgeon/run >"$fixture/cryptgeon.log" 2>&1 &
app_pid=$!
bashio /etc/s6-overlay/s6-rc.d/nginx/run >"$fixture/nginx.log" 2>&1 &
nginx_pid=$!

# Readiness exercises the real backend through the existing optional HTTP listener.
# No notes are created or persisted and no listener is published outside the container.
attempt=0
until curl --max-time 2 -fsS http://127.0.0.1:5594/healthz >/dev/null 2>&1; do
    attempt=$((attempt + 1))
    if [ "$attempt" -ge 60 ] || ! kill -0 "$valkey_pid" "$app_pid" "$nginx_pid" 2>/dev/null; then
        cat "$fixture/supervisor.log" "$fixture/valkey.log" "$fixture/cryptgeon.log" "$fixture/nginx.log" >&2
        exit 1
    fi
    sleep 1
done
valkey-cli -h 127.0.0.1 -p 6379 ping | grep -qx PONG
curl --max-time 5 -fsS http://127.0.0.1:8000/healthz >/dev/null
curl --max-time 5 -fsS http://127.0.0.1:5594/ >/dev/null
printf '%s\n' 'PASS: Cryptgeon starts with disposable empty state and serves its health endpoint and frontend'
