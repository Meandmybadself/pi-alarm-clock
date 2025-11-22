# Testing Guide

## Pre-Installation Testing

### 1. Test Audio Hardware

```bash
# List audio devices
aplay -l

# Test audio output
speaker-test -t wav -c 2 -l 1

# Test volume control
amixer set Master 50%
amixer get Master

# Test with a WAV file
aplay /usr/share/sounds/alsa/Front_Center.wav
```

### 2. Test MP3 Playback

```bash
# Install mpg123 if not already installed
sudo apt install mpg123

# Test with a sample MP3 (you'll need to provide one)
mpg123 /path/to/test.mp3

# Test looping
mpg123 --loop 3 /path/to/test.mp3
```

### 3. Test Display

```bash
# Check display resolution
xrandr

# Test X server
DISPLAY=:0 xset q

# Test screen blanking disable
xset s off
xset -dpms
xset s noblank
xset q | grep -A 5 "Screen Saver"
```

## Post-Installation Testing

### 1. Test Server

```bash
# Check if server is running
sudo systemctl status alarm-clock.service

# Check if port 3000 is listening
sudo netstat -tulpn | grep :3000

# Test API health endpoint
curl http://localhost:3000/api/health

# Expected output:
# {"status":"ok","timestamp":"2024-11-22T..."}
```

### 2. Test Database

```bash
# Check if database was created
ls -lh /home/jeffery/alarm-clock/server/data/

# Query database directly
cd /home/jeffery/alarm-clock/server/data
sqlite3 alarms.db "SELECT * FROM settings;"
sqlite3 alarms.db "SELECT * FROM alarms;"
```

### 3. Test API Endpoints

#### Get Settings
```bash
curl http://localhost:3000/api/settings
```

#### Create Test Alarm
```bash
curl -X POST http://localhost:3000/api/alarms \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Alarm",
    "time": "07:30",
    "enabled": true,
    "days": [1,2,3,4,5],
    "soundFile": "test.mp3"
  }'
```

#### List Alarms
```bash
curl http://localhost:3000/api/alarms
```

#### Get Next Alarm
```bash
curl http://localhost:3000/api/alarms/next/scheduled
```

### 4. Test Display UI

```bash
# Access from Raspberry Pi browser
chromium-browser http://localhost:3000/display

# Or from another device (replace with Pi's IP)
# http://192.168.1.100:3000/display
```

Check for:
- Clock displays current time
- Time updates every second
- Display is readable and properly sized
- Custom font loads (if provided)
- No console errors (open DevTools: Ctrl+Shift+I)

### 5. Test Admin UI

Access from any browser: `http://<raspberry-pi-ip>:3000/admin`

Test functionality:
- [ ] Page loads without errors
- [ ] Can view list of alarms (should be empty initially)
- [ ] Can create a new alarm
- [ ] Can edit an existing alarm
- [ ] Can toggle alarm on/off
- [ ] Can delete an alarm
- [ ] Can upload an MP3 file
- [ ] Can view uploaded sound files
- [ ] Can delete sound files
- [ ] Can adjust volume slider
- [ ] Can adjust other settings

### 6. Test WebSocket Connection

```bash
# Install wscat if needed
npm install -g wscat

# Connect to WebSocket
wscat -c ws://localhost:3000/ws

# You should see connection established
# Trigger an event (like creating/updating alarm from admin UI)
# You should see WebSocket messages
```

### 7. Test Alarm Triggering

#### Method 1: Create an alarm for 1 minute from now

1. Open admin UI
2. Create alarm for current_time + 1 minute
3. Enable the alarm
4. Wait and observe:
   - Display UI should show alarm flash
   - Audio should play
   - Can dismiss or snooze

#### Method 2: Manual trigger test

```bash
# SSH into Raspberry Pi
# Trigger a test alarm by temporarily changing system time
# (Don't do this if the Pi is being used for anything else)

# Save current time
date

# Set time to 1 minute before an alarm
sudo date -s "2024-11-22 07:29:00"

# Watch the display, alarm should trigger at 07:30

# Restore correct time
sudo systemctl restart systemd-timesyncd
# Or manually: sudo date -s "2024-11-22 actual:time"
```

### 8. Test Snooze Functionality

1. Trigger an alarm (as above)
2. Touch "Snooze" button on display
3. Verify:
   - Audio stops
   - Screen returns to normal clock display
   - Alarm triggers again after snooze duration (default 9 min)

### 9. Test Dismiss Functionality

1. Trigger an alarm
2. Touch "Dismiss" button on display
3. Verify:
   - Audio stops
   - Screen returns to normal clock display
   - Alarm does not trigger again (unless scheduled for next day)

### 10. Test Kiosk Mode

```bash
# Reboot the Pi
sudo reboot

# After reboot, verify:
# - Display automatically shows clock (no desktop visible)
# - No cursor visible (if unclutter is working)
# - Screen doesn't blank after idle time
# - Chromium is in full-screen mode
```

Check kiosk mode:
- [ ] Clock display launches automatically
- [ ] Full-screen (no browser UI visible)
- [ ] No screen blanking after 10+ minutes
- [ ] Cursor hidden or auto-hidden

### 11. Test SSH MOTD

```bash
# SSH into the Raspberry Pi from another computer
ssh jeffery@<raspberry-pi-ip>

# You should see the alarm clock emoji ⏰ and status information
```

Expected output:
```
╔═══════════════════════════════════════╗
║   ⏰  Alarm Clock System  ⏰         ║
╔═══════════════════════════════════════╝
║
║ System Status:
║ - Server: active
║ - Time: 2024-11-22 10:30:00
║
║ Admin Interface:
║ - http://192.168.1.100:3000/admin
║
╚═══════════════════════════════════════
```

### 12. Test Audio Fade-In

1. Set fade-in duration to 10 seconds in settings
2. Trigger an alarm
3. Verify audio starts quiet and gradually increases

### 13. Test System Reliability

#### Auto-restart on crash
```bash
# Simulate a crash
sudo systemctl stop alarm-clock.service
sleep 15
sudo systemctl status alarm-clock.service
# Should show it restarted automatically
```

#### Survive reboot
```bash
sudo reboot
# After reboot, check:
sudo systemctl status alarm-clock.service
# Should be active
```

### 14. Test Multiple Alarms

1. Create 3 different alarms
2. Enable all of them
3. Check next alarm displays correctly
4. Disable one, check next alarm updates
5. Verify each triggers at correct time

### 15. Load Testing

```bash
# Test many rapid API calls
for i in {1..50}; do
  curl -s http://localhost:3000/api/settings > /dev/null &
done
wait

# Check server is still responsive
curl http://localhost:3000/api/health
```

## Integration Tests

### Full Day Simulation

1. Set up a complete alarm schedule:
   - Weekday morning alarm (M-F, 7:00 AM)
   - Weekend alarm (Sa-Su, 9:00 AM)
   - Different sound files for each

2. Test each alarm triggers correctly
3. Test that weekday alarms don't trigger on weekends
4. Test that disabled alarms don't trigger

### Network Connectivity Tests

#### WiFi Disconnection
1. Disconnect WiFi
2. Verify display continues to work
3. Alarms still trigger
4. Reconnect WiFi
5. Admin interface accessible again

#### Multiple Admin Clients
1. Open admin UI from 2+ devices simultaneously
2. Make changes from one
3. Verify changes reflected in the other
4. Test no conflicts or errors

## Performance Monitoring

### Check Resource Usage

```bash
# CPU and Memory usage
top -p $(pgrep -f "node.*alarm-clock")

# Detailed process info
ps aux | grep alarm-clock

# Check disk space
df -h

# Check log size
sudo journalctl -u alarm-clock.service --disk-usage
```

### Monitor Logs

```bash
# Watch logs in real-time
sudo journalctl -u alarm-clock.service -f

# Look for errors
sudo journalctl -u alarm-clock.service | grep -i error

# Last 100 lines
sudo journalctl -u alarm-clock.service -n 100
```

## Common Issues and Solutions

### Server won't start
- Check logs: `sudo journalctl -u alarm-clock.service -n 50`
- Verify Node.js installed: `node --version`
- Check port not in use: `sudo netstat -tulpn | grep 3000`

### No audio during alarm
- Test audio: `speaker-test -t wav -c 2`
- Check volume: `amixer get Master`
- Verify MP3 file exists: `ls -lh /home/jeffery/alarm-clock/assets/sounds/`
- Test mpg123: `mpg123 /path/to/test.mp3`

### Display not updating
- Check WebSocket connection in browser DevTools
- Verify server is running
- Check for JavaScript errors in console

### Kiosk mode not launching
- Check autostart file: `cat ~/.config/autostart/kiosk.desktop`
- Check script: `cat /home/jeffery/alarm-clock/config/kiosk.sh`
- Test script manually: `bash /home/jeffery/alarm-clock/config/kiosk.sh`

### Screen blanking
- Run: `xset s off && xset -dpms && xset s noblank`
- Check settings persist: `xset q | grep "Screen Saver"`
- Add to kiosk.sh if needed

## Test Checklist

Before considering the system production-ready:

**Installation:**
- [ ] All packages installed successfully
- [ ] Server builds without errors
- [ ] Both client UIs build without errors
- [ ] All scripts are executable

**Audio:**
- [ ] Audio hardware recognized
- [ ] Speaker test plays sound
- [ ] Volume control works
- [ ] MP3 playback works
- [ ] Fade-in works

**Server:**
- [ ] Service starts automatically on boot
- [ ] API endpoints respond correctly
- [ ] Database created and accessible
- [ ] WebSocket connections work
- [ ] Logs show no errors

**Display UI:**
- [ ] Clock shows correct time
- [ ] Updates every second
- [ ] Custom font loads
- [ ] Alarm triggers display correctly
- [ ] Touch controls work (dismiss/snooze)
- [ ] Next alarm displays correctly

**Admin UI:**
- [ ] Accessible from network
- [ ] Can create alarms
- [ ] Can edit alarms
- [ ] Can delete alarms
- [ ] Can upload MP3s
- [ ] Settings adjustments work
- [ ] Changes reflected immediately

**Alarms:**
- [ ] Alarms trigger at correct time
- [ ] Audio plays correctly
- [ ] Visual effects work
- [ ] Snooze works
- [ ] Dismiss works
- [ ] Multiple alarms work
- [ ] Day-of-week filtering works

**System:**
- [ ] Boots to kiosk mode automatically
- [ ] Screen doesn't blank
- [ ] Survives reboot
- [ ] Auto-restarts on crash
- [ ] SSH MOTD shows
- [ ] Performance is acceptable

## Automated Testing

For continuous testing, consider creating these scripts:

### tests/api-test.sh
```bash
#!/bin/bash
# Quick API smoke test

BASE_URL="http://localhost:3000/api"

# Test health
curl -f $BASE_URL/health || exit 1

# Test settings
curl -f $BASE_URL/settings || exit 1

# Test alarms list
curl -f $BASE_URL/alarms || exit 1

echo "All API tests passed!"
```

### tests/system-test.sh
```bash
#!/bin/bash
# System health check

# Check service
systemctl is-active alarm-clock.service || exit 1

# Check audio
aplay -l > /dev/null || exit 1

# Check database
[ -f /home/jeffery/alarm-clock/server/data/alarms.db ] || exit 1

echo "System health check passed!"
```

Run these periodically or on startup to ensure everything is working.

