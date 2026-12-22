#!/bin/zsh
# disegna.sh nome... : una tavola per volta per processo, salta quelle già fatte
cd "$(dirname "$0")/../../.."; LOG=${LOG:-/tmp}
una() { [[ -f grafica/originali/$1.png ]] && return; codex exec -s workspace-write --skip-git-repo-check -c model_reasoning_effort="low" -i grafica/prompts/giro19/riferimento.png -- "$(cat grafica/prompts/giro19/$1.md)" </dev/null >$LOG/$1.log 2>&1; [[ -f grafica/originali/$1.png ]] && echo "fatta $1" || echo "MANCA $1"; }
for n in "$@"; do una $n; done
