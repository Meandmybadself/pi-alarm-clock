#!/bin/bash

# Quick system health check for alarm clock

echo "Alarm Clock System Health Check"
echo "================================"
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

check_service() {
    if systemctl is-active --quiet alarm-clock.service; then
        echo -e "${GREEN}✓${NC} Server service is running"
        return 0
    else
        echo -e "${RED}✗${NC} Server service is NOT running"
        return 1
    fi
}

check_port() {
    if ss -tulpn 2>/dev/null | grep -q ":3000"; then
        echo -e "${GREEN}✓${NC} Port 3000 is listening"
        return 0
    else
        echo -e "${RED}✗${NC} Port 3000 is NOT listening"
        return 1
    fi
}

check_database() {
    if [ -f /home/jeffery/alarm-clock/server/data/alarms.db ]; then
        echo -e "${GREEN}✓${NC} Database exists"
        return 0
    else
        echo -e "${RED}✗${NC} Database does NOT exist"
        return 1
    fi
}

check_audio() {
    if aplay -l >/dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} Audio hardware detected"
        return 0
    else
        echo -e "${RED}✗${NC} Audio hardware NOT detected"
        return 1
    fi
}

check_api() {
    if curl -sf http://localhost:3000/api/health >/dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} API responding"
        return 0
    else
        echo -e "${RED}✗${NC} API NOT responding"
        return 1
    fi
}

check_sounds() {
    local count=$(find /home/jeffery/alarm-clock/assets/sounds -name "*.mp3" 2>/dev/null | wc -l)
    if [ "$count" -gt 0 ]; then
        echo -e "${GREEN}✓${NC} Sound files available ($count MP3s)"
        return 0
    else
        echo -e "${YELLOW}⚠${NC} No sound files uploaded yet"
        return 1
    fi
}

# Run all checks
FAILURES=0

check_service || ((FAILURES++))
check_port || ((FAILURES++))
check_database || ((FAILURES++))
check_audio || ((FAILURES++))
check_api || ((FAILURES++))
check_sounds || true  # Don't count as failure

echo ""
if [ $FAILURES -eq 0 ]; then
    echo -e "${GREEN}All critical checks passed!${NC}"
    echo ""
    echo "Admin interface: http://$(hostname -I | awk '{print $1}'):3000/admin"
    exit 0
else
    echo -e "${RED}$FAILURES check(s) failed${NC}"
    echo ""
    echo "Troubleshooting:"
    echo "  - View logs: sudo journalctl -u alarm-clock.service -n 50"
    echo "  - Restart service: sudo systemctl restart alarm-clock.service"
    echo "  - Check status: sudo systemctl status alarm-clock.service"
    exit 1
fi

