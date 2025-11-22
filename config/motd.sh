#!/bin/bash

echo ""
echo "╔═══════════════════════════════════════╗"
echo "║   ⏰  Alarm Clock System  ⏰         ║"
echo "╔═══════════════════════════════════════╝"
echo "║"
echo "║ System Status:"
echo "║ - Server: $(systemctl is-active alarm-clock.service)"
echo "║ - Time: $(date '+%Y-%m-%d %H:%M:%S')"
echo "║"
echo "║ Admin Interface:"
echo "║ - http://$(hostname -I | awk '{print $1}'):3000/admin"
echo "║"
echo "╚═══════════════════════════════════════"
echo ""

