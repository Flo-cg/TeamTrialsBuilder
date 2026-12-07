#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
UNIT_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/systemd/user"
SERVICE="team-trials-builder-update.service"
TIMER="team-trials-builder-update.timer"

if [[ "$ROOT" == *[[:space:]]* ]]; then
  echo "Error: the project path contains spaces." >&2
  echo "Move the project to a path without spaces and run the installer again." >&2
  exit 1
fi

usage() {
  echo "Usage: bash tools/install-linux-update.sh [--remove]"
  echo
  echo "  (no option)  install and enable the daily systemd user timer"
  echo "  --remove     stop and remove the timer"
}

if [ "${1:-}" = "-h" ] || [ "${1:-}" = "--help" ]; then
  usage
  exit 0
fi

if ! command -v systemctl >/dev/null 2>&1 || ! systemctl --user show-environment >/dev/null 2>&1; then
  echo "systemd user services are not available on this system." >&2
  echo "Use cron instead: schedule 'bash tools/update-roster.sh'." >&2
  exit 1
fi

if [ "${1:-}" = "--remove" ] || [ "${1:-}" = "remove" ] || [ "${1:-}" = "uninstall" ]; then
  systemctl --user disable --now "$TIMER" 2>/dev/null || true
  rm -f "$UNIT_DIR/$TIMER" "$UNIT_DIR/$SERVICE"
  systemctl --user daemon-reload
  echo "Removed the Team Trials Builder update timer."
  exit 0
fi

if [ -n "${1:-}" ]; then
  usage >&2
  exit 2
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Warning: node was not found. Install Node.js 18+ before the timer runs." >&2
fi

if ! command -v magick >/dev/null 2>&1 && ! command -v convert >/dev/null 2>&1; then
  echo "Warning: ImageMagick was not found. Chibi artwork will not be cropped." >&2
fi

mkdir -p "$UNIT_DIR"
BASH_BIN="$(command -v bash)"

cat > "$UNIT_DIR/$SERVICE" <<EOF
[Unit]
Description=Team Trials Builder roster update

[Service]
Type=oneshot
WorkingDirectory=$ROOT
Environment="PATH=$PATH"
ExecStart="$BASH_BIN" "$ROOT/tools/update-roster.sh"
EOF

cat > "$UNIT_DIR/$TIMER" <<EOF
[Unit]
Description=Daily Team Trials Builder roster update

[Timer]
OnCalendar=*-*-* 22:10:00 UTC
Persistent=true
Unit=$SERVICE

[Install]
WantedBy=timers.target
EOF

systemctl --user daemon-reload
systemctl --user reset-failed "$SERVICE" "$TIMER" 2>/dev/null || true
systemctl --user enable --now "$TIMER"

echo
echo "Installed the Team Trials Builder update timer."
echo "It runs daily at 22:10 UTC (23:10 Paris in winter, 00:10 in summer),"
echo "and catches up after login if the machine was off at that time."
echo
systemctl --user list-timers "$TIMER" --no-pager 2>/dev/null || true
