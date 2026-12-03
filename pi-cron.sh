#!/bin/bash
# Linux/Raspberry Pi scheduler for the trading bots — replaces setup-laptop.ps1's
# Windows tasks. Debian's cron has no CRON_TZ and the Pi's clock is UTC, so cron
# ticks this every minute on weekdays and the schedule below is matched against
# US Eastern wall time. That keeps it readable in market time and DST-proof.
#
# crontab line (crontab -e):
#   * * * * 1-5 /home/admin/trading/bot/pi-cron.sh
#
# ONLY ONE MACHINE may run this schedule against these accounts. Two schedulers
# doubled every order on 2026-07-28 — disable the Windows tasks first.
cd "$(dirname "$0")" || exit 1

# The Pi has no IPv6 route. Node 20 races IPv6 against IPv4 and gives the IPv4
# attempt only 250 ms, so a slow first connect fails as "fetch failed"
# (seen against api.telegram.org during setup). Go straight to IPv4.
export NODE_OPTIONS="--no-network-family-autoselection --dns-result-order=ipv4first"

hm=$(TZ=America/New_York date +%H:%M)
t=$((10#${hm%:*} * 60 + 10#${hm#*:}))   # minutes past ET midnight

# run <dir> <log> <script> [args]: one instance at a time per log (flock -n is the
# Windows "IgnoreNew"), killed after 10 min (the Windows ExecutionTimeLimit).
run() {
  local dir=$1 log=$2; shift 2
  ( cd "$dir" && flock -n ".${log}.lock" timeout 600 node "$@" >> "$log" 2>&1 ) &
}

# Bot F has no keys until its paper account exists. Skip it rather than run a
# keyless bot that no-ops all day and looks healthy in the logs.
F=""; grep -qE '^APCA_API_KEY_ID=.+' "bot f/.env" 2>/dev/null && F=1
# Bot N (noise band on QQQ, added 2026-12-02) replaces Bot F on a reset paper
# account. It switches on when "bot n/.env" has keys, and Bot F stops then (add
# the keys after the close, once F is flat).
N=""; grep -qE '^APCA_API_KEY_ID=.+' "bot n/.env" 2>/dev/null && N=1 && F=""

case $hm in
  08:55) run . regime.log regime.js ;;
  09:00) run "bot b" scan.log scan.js
         run "bot c" scan.log scan.js
         [ -n "$F" ] && run "bot f" scan.log scan.js ;;
  09:40) run . watchdog.log watchdog.js open ;;
  # Backup flatten. Also fires at 12:57/12:59 for early-close days (2026-11-27
  # closed at 13:00 and the 15:57 run found the market shut, stranding C/F
  # shorts over a weekend). --near-close makes flatten.js act only when the
  # market is open AND the real close (from /v2/clock) is within 15 minutes,
  # so the 12:57 run is a no-op on a normal day.
  12:57|12:59|15:57|15:59) run "bot b" flatten.log flatten.js --near-close
               run "bot c" flatten.log flatten.js --near-close
               [ -n "$F" ] && run "bot f" flatten.log flatten.js --near-close
               [ -n "$N" ] && run "bot n" flatten.log flatten.js --near-close ;;
  16:05) run . watchdog.log watchdog.js close ;;
esac

# ORB bots: every 5 min, 9:30 -> 16:00 ET.
if (( t >= 570 && t <= 960 && t % 5 == 0 )); then
  run "bot b" stockbot.log stockbot.js
  run "bot c" stockbot.log stockbot.js
  [ -n "$F" ] && run "bot f" stockbot.log stockbot.js
  [ -n "$N" ] && run "bot n" noisebot.log noisebot.js   # decides only on :00/:30, heartbeat otherwise
fi

# Bot E (swing) was retired 2026-11-23: its paper account was reset and handed
# to Bot F. Code and trade history are in archive/swing/.

wait
