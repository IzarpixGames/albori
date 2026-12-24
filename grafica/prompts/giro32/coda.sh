#!/bin/zsh
# coda.sh nome... : ogni tavola con il riferimento delle stanze
cd "$(dirname "$0")/../../.."; LOG=${LOG:-/tmp}; G=grafica/prompts/giro32
for n in "$@"; do k=0
  while [[ ! -f grafica/originali/$n.png && $k -lt 12 ]]; do k=$((k+1))
    codex exec -s workspace-write --skip-git-repo-check -c model_reasoning_effort="low" -i $G/riferimento.png -- "$(cat $G/$n.md)" </dev/null >"$LOG/$n.log" 2>&1
    [[ -f grafica/originali/$n.png ]] && { echo "fatta $n"; break; }
    grep -q usage_limit_reached "$LOG/$n.log" && sleep 600 || { [[ $k -gt 3 ]] && break; }
  done; [[ -f grafica/originali/$n.png ]] || echo "MANCA $n"; done
