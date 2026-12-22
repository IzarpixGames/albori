#!/bin/zsh
# coda.sh giro/nome... : disegna le tavole mancanti; se il limite delle immagini è finito aspetta dieci minuti e riprova
cd "$(dirname "$0")/../../.."; LOG=${LOG:-/tmp}
for q in "$@"; do g=${q%%/*}; n=${q##*/}; k=0; rif=grafica/prompts/$g/$n.rif.png; [[ -f $rif ]] || rif=grafica/prompts/$g/riferimento.png
  while [[ ! -f grafica/originali/$n.png && $k -lt 30 ]]; do k=$((k+1))
    codex exec -s workspace-write --skip-git-repo-check -c model_reasoning_effort="low" -i $rif -- "$(cat grafica/prompts/$g/$n.md)" </dev/null >"$LOG/$n.log" 2>&1
    [[ -f grafica/originali/$n.png ]] && { echo "fatta $n"; break; }
    grep -q usage_limit_reached "$LOG/$n.log" && sleep 600 || { [[ $k -gt 3 ]] && break; }
  done; [[ -f grafica/originali/$n.png ]] || echo "MANCA $n"; done
