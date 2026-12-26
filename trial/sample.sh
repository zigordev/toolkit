#!/usr/bin/env bash
set -uo pipefail

while :; do
  printf '=== %s\n' "$(date -u +%H:%M:%S)"
  printf 'load %s\n' "$(sysctl -n vm.loadavg)"
  printf 'swap %s\n' "$(sysctl -n vm.swapusage)"
  vm_stat | awk -F': *' '
    /Pages free/ { printf "vm free %d\n", $2 }
    /Pages wired/ { printf "vm wired %d\n", $2 }
    /occupied by compressor/ { printf "vm compressor %d\n", $2 }
    /Pageins/ { printf "vm pageins %d\n", $2 }
    /Pageouts/ { printf "vm pageouts %d\n", $2 }
    /Swapins/ { printf "vm swapins %d\n", $2 }
    /Swapouts/ { printf "vm swapouts %d\n", $2 }
    /Decompressions/ { printf "vm decompressions %d\n", $2 }'
  ps -Ao pid=,nice=,time=,rss=,comm=
  sleep 10
done
