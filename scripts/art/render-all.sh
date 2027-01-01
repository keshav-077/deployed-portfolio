#!/bin/sh
# Render every still at full size, then the loops for the six lead projects. Safe to stop and restart.
PY="$1"; OUT="$2"
"$PY" render.py ledgeriq paperloom healthcare-assistant invoiceflow-ai logisticshub hinglish-turn-detector sign-language-detection earthquake-prediction all --out "$OUT/full"
"$PY" render.py ledgeriq --loop 20 --size loop-large --out "$OUT/loop"
"$PY" render.py paperloom healthcare-assistant invoiceflow-ai logisticshub hinglish-turn-detector --loop 20 --out "$OUT/loop"
