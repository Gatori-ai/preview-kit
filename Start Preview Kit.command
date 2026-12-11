#!/bin/bash
# Double-click to start Preview Kit on macOS. It opens the demo page in your browser with the panel showing.
# Keep this window open while you use the page; close it to stop.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo "Preview Kit needs Node 20 or later. Install it from https://nodejs.org, then double-click this file again."
  read -r -p "Press Return to close."
  exit 1
fi
node bin/preview.mjs serve --open
read -r -p "Preview Kit stopped. Press Return to close."
