#!/usr/bin/env bash
# Bake the rendered Arabic HTML into each page so crawlers see real content.
# Run after editing content.js / clients.json:  bash tools_prerender.sh
set -u
cd "$(dirname "$0")"
PORT=8150
python3 -m http.server $PORT >/tmp/prerender.log 2>&1 &
SRV=$!
sleep 1.5
PAGES="index.html 404.html about.html quote.html contact.html careers.html privacy.html terms.html thank-you.html services/index.html services/business-development.html services/digital-marketing.html services/team-outsourcing.html services/sales.html services/b2b.html work/index.html"
for p in $PAGES; do
  tmp=$(mktemp)
  google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=6000 --dump-dom "http://127.0.0.1:$PORT/$p" 2>/dev/null > "$tmp"
  if grep -q 'class="site-head"' "$tmp" && grep -q '</main>' "$tmp"; then
    if ! head -1 "$tmp" | grep -qi '<!doctype'; then
      { echo '<!doctype html>'; cat "$tmp"; } > "$tmp.2" && mv "$tmp.2" "$tmp"
    fi
    cp "$tmp" "$p"
    echo "prerendered $p  $(wc -c < "$p") bytes"
  else
    echo "SKIPPED $p (no rendered content)"
  fi
  rm -f "$tmp"
done
kill $SRV 2>/dev/null
echo done
