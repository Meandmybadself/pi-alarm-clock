# Quick Start Guide

## For First-Time Setup

### 1. Prerequisites Check

Ensure you have:
- Raspberry Pi 3 or newer with Raspberry Pi OS installed
- 7" touchscreen display connected
- Speaker/amplifier connected
- Internet connection
- At least one MP3 file for alarm sound

### 2. Quick Installation

```bash
# Navigate to project directory
cd /home/jeffery/alarm-clock

# Run development setup (installs dependencies)
./scripts/dev-setup.sh

# Build all components
./scripts/build-all.sh

# Install system services
./scripts/install-services.sh

# Start the server
sudo systemctl start alarm-clock.service

# Check health
./scripts/health-check.sh
```

### 3. Configure Your First Alarm

1. Find your Raspberry Pi's IP address:
   ```bash
   hostname -I
   ```

2. Open a web browser on any device and go to:
   ```
   http://<raspberry-pi-ip>:3000/admin
   ```

3. Upload an MP3 file:
   - Click "+ Upload MP3"
   - Select your alarm sound file
   - Wait for upload to complete

4. Create an alarm:
   - Click "+ Add Alarm"
   - Enter a name (e.g., "Morning Alarm")
   - Set the time
   - Select which days of the week
   - Choose your uploaded sound file
   - Make sure "Enabled" is checked
   - Click "Save"

### 4. Test the Alarm

Set an alarm for 2 minutes from now to test:
- The display should flash red when it triggers
- Audio should play
- You can test Snooze and Dismiss buttons

### 5. Enable Auto-Start (Optional)

To make the clock display launch automatically on boot:

```bash
sudo reboot
```

After reboot, the clock should appear automatically in full-screen mode.

## Daily Use

### Viewing the Clock

The clock display shows:
- Current time in large digits
- Current date
- Next scheduled alarm (if any)
- Connection status indicator

### Managing Alarms

Access the admin interface from any device:
```
http://<raspberry-pi-ip>:3000/admin
```

You can:
- Create multiple alarms
- Toggle alarms on/off without deleting them
- Set different sounds for different alarms
- Adjust volume and settings

### When an Alarm Triggers

The display will:
- Flash red
- Show "ALARM!" message
- Play the selected sound

Touch the screen to:
- **Dismiss** - Stop the alarm
- **Snooze** - Stop for 9 minutes (or your configured duration)

## Useful Commands

### Check Status
```bash
# Quick health check
./scripts/health-check.sh

# Detailed service status
sudo systemctl status alarm-clock.service

# View logs
sudo journalctl -u alarm-clock.service -f
```

### Restart Server
```bash
sudo systemctl restart alarm-clock.service
```

### Backup Your Data
```bash
./scripts/backup.sh
```

### Restore from Backup
```bash
# List backups
ls ~/alarm-clock-backups/

# Restore database
cp ~/alarm-clock-backups/alarms-YYYYMMDD-HHMMSS.db \
   /home/jeffery/alarm-clock/server/data/alarms.db

# Restart server
sudo systemctl restart alarm-clock.service
```

## Troubleshooting Quick Fixes

### Alarm Not Triggering
1. Check the alarm is enabled (toggle should be blue in admin UI)
2. Verify the time is correct: `date`
3. Check at least one day of week is selected
4. View logs: `sudo journalctl -u alarm-clock.service -n 50`

### No Sound
1. Test audio: `speaker-test -t wav -c 2`
2. Check volume: `amixer get Master`
3. Increase volume: `amixer set Master 80%`
4. Test MP3 player: `mpg123 /home/jeffery/alarm-clock/assets/sounds/yourfile.mp3`

### Can't Access Admin Interface
1. Find the correct IP: `hostname -I`
2. Check server is running: `sudo systemctl status alarm-clock.service`
3. Check firewall: `sudo ufw status`
4. Try from the Pi itself: `chromium-browser http://localhost:3000/admin`

### Display Not Showing
1. Check if server is running: `./scripts/health-check.sh`
2. Restart kiosk mode: Kill Chromium and run `./config/kiosk.sh`
3. Check X display: `echo $DISPLAY` (should show `:0` or similar)

### Server Won't Start
1. Check logs: `sudo journalctl -u alarm-clock.service -xe`
2. Try manual start: `cd /home/jeffery/alarm-clock/server && pnpm run dev`
3. Check port availability: `sudo netstat -tulpn | grep 3000`

## Tips and Best Practices

### Multiple Alarms
- Use descriptive names: "School Days", "Weekend", "Weekday"
- Different sounds help identify which alarm is triggering
- Disable instead of delete alarms you might reuse

### Sound Files
- Use MP3 format
- Keep files under 10MB for best performance
- Gentle songs work better than jarring sounds for children
- Test volume level before using overnight

### Maintenance
- Run backup weekly: `./scripts/backup.sh`
- Check for system updates monthly: `sudo apt update && sudo apt upgrade`
- Clean old backups to save space

### Network
- Consider setting a static IP for easier access
- Enable mDNS to use `http://alarmclock.local:3000/admin`
- Keep on a reliable WiFi network

## Next Steps

For more detailed information, see:
- [SETUP.md](SETUP.md) - Complete installation guide
- [TESTING.md](TESTING.md) - Testing and validation
- [README.md](../README.md) - Full documentation

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Run health check: `./scripts/health-check.sh`
3. Review logs: `sudo journalctl -u alarm-clock.service -n 100`
4. See detailed docs in the `docs/` folder

