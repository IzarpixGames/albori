#!/bin/zsh
# Disegna le tavole dei giri 25 e 26 che mancano ancora (quelle già fatte vengono saltate). I log stanno fuori dal repository.
cd "$(dirname "$0")/../.."; export LOG="$HOME/Library/Application Support/Albori/prove-sviluppo/cx"; mkdir -p "$LOG"; P=grafica/prompts; o=grafica/originali
rif() { [[ -f $o/$1.png ]] && { [[ -f $P/giro26/$2.rif.png ]] || sips -Z 1000 $o/$1.png --out $P/giro26/$2.rif.png >/dev/null; zsh $P/giro26/coda.sh giro26/$2; }; }
( zsh $P/giro26/coda.sh giro26/{pn_peste,mt_c,ax_c,al_porto,sg_10,mg_citta2,ax_navi,dr_a,dr_b,dr_c,dr_fa,dr_fb,dr_fc,dr_tana}; for x in a b c; do rif dr_$x dr_g$x; done; rif mt_a mt_ga; rif mt_b mt_gb; rif ax_a ax_ga; rif ax_b ax_gb ) &
( for s in gi lo pa ve no ar an sa; do zsh $P/giro25/coda.sh giro25/rp_${s}_0 giro25/rp_${s}_1; done; zsh $P/giro25/coda.sh giro25/gv_a ) &
wait
