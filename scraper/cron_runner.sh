#!/bin/bash
# Cron runner: executes the scraper every hour
echo "[*] VulnES Scraper Cron — Starting loop..."
echo "[*] Will run every ${SCRAPER_INTERVAL_SECONDS:-3600} seconds"

while true; do
    echo ""
    echo "=========================================="
    echo "[*] $(date '+%Y-%m-%d %H:%M:%S') — Running scraper..."
    echo "=========================================="
    
    python -u main.py
    
    EXIT_CODE=$?
    if [ $EXIT_CODE -eq 0 ]; then
        echo "[✓] Scraper finished successfully"
    else
        echo "[!] Scraper exited with code $EXIT_CODE"
    fi
    
    INTERVAL=${SCRAPER_INTERVAL_SECONDS:-3600}
    echo "[*] Next run in $INTERVAL seconds ($(date -d "+${INTERVAL} seconds" '+%H:%M:%S' 2>/dev/null || echo 'N/A'))..."
    sleep $INTERVAL
done
