#!/bin/bash
# Starts the Margin bridge and opens the site from the bridge, so the Canvas
# token connection works without any CORS trouble.
cd "$(dirname "$0")" || exit 1
( sleep 1; open "http://127.0.0.1:8788/" ) &
exec node bridge.mjs
