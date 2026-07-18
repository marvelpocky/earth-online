#!/bin/sh
cd "$(dirname "$0")"
: "${PORT:=4173}"
if [ -z "$NOTION_TOKEN" ]; then
  echo "NOTION_TOKEN is not set; starting in local fallback mode."
fi
PORT="$PORT" node server.mjs
