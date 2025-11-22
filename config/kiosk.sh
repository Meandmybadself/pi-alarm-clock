#!/bin/bash

# Wait for the server to be ready
sleep 5

# Rotate display to landscape using xrandr
# Find the display name and rotate it
DISPLAY_OUTPUT=$(xrandr | grep " connected" | awk '{print $1}' | head -1)
if [ -n "$DISPLAY_OUTPUT" ]; then
    xrandr --output "$DISPLAY_OUTPUT" --rotate right
fi

# Disable screen blanking
xset s off
xset -dpms
xset s noblank

# Hide cursor
unclutter -idle 0.1 &

# Launch Chromium in kiosk mode
chromium \
  --kiosk \
  --noerrdialogs \
  --disable-infobars \
  --no-first-run \
  --fast \
  --fast-start \
  --disable-pinch \
  --overscroll-history-navigation=0 \
  --disable-features=TranslateUI \
  --disk-cache-dir=/dev/null \
  --password-store=basic \
  http://localhost:3000/display
  