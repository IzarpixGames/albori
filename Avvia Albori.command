#!/bin/zsh
# Se l'app non va: apre Albori nel browser. Chiudere questa finestra lo spegne.
cd "$(dirname "$0")" && node strumenti/serve.mjs --apri
