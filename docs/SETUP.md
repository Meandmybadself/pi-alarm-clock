# Raspberry Pi Alarm Clock - Setup Guide

## System Requirements

- Raspberry Pi 3 Model B or newer
- Raspberry Pi Touch Display 2 (7" 720x1280)
- Speaker and amplifier (recommended: I2S DAC HAT like HiFiBerry or Adafruit I2S)
- MicroSD card (16GB or larger)
- Power supply

## Installation Steps

### 1. Prepare Raspberry Pi OS

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y \
  nodejs \
  npm \
  chromium-browser \
  x11-xserver-utils \
  unclutter \
  mpg123 \
  alsa-utils \
  pulseaudio \
  sqlite3

# Install pnpm globally
sudo npm install -g pnpm

# Verify Node.js version (should be 16+)
node --version
```

### 2. Configure Audio Hardware

#### For I2S DAC HAT (e.g., HiFiBerry):

```bash
# Edit boot config
sudo nano /boot/config.txt

# Add these lines (adjust for your specific HAT):
dtoverlay=hifiberry-dac
#dtparam=audio=off  # Disable onboard audio if needed

# Reboot
sudo reboot

# Test audio
speaker-test -t wav -c 2

# Set default volume
amixer set Master 50%
```

#### For USB Audio or 3.5mm jack:

```bash
# List audio devices
aplay -l

# Test audio
speaker-test -t wav -c 2

# Set volume
amixer set Master 50%
```

### 3. Build the Application

```bash
cd /home/jeffery/alarm-clock

# Build server
cd server
pnpm install
mkdir -p data assets/sounds
pnpm run build

# Build display UI
cd ../client/display
pnpm install
pnpm run build

# Build admin UI
cd ../client/admin
pnpm install
pnpm run build

# Copy built files to server
mkdir -p ../../server/client/display/dist
mkdir -p ../../server/client/admin/dist
cp -r dist/* ../../server/client/display/dist/
cd ../admin
cp -r dist/* ../../server/client/admin/dist/
```

### 4. Configure Systemd Service

```bash
# Copy service file
sudo cp /home/jeffery/alarm-clock/config/alarm-clock.service /etc/systemd/system/

# Reload systemd
sudo systemctl daemon-reload

# Enable and start service
sudo systemctl enable alarm-clock.service
sudo systemctl start alarm-clock.service

# Check status
sudo systemctl status alarm-clock.service

# View logs
sudo journalctl -u alarm-clock.service -f
```

### 5. Configure Auto-Login and Kiosk Mode

```bash
# Enable auto-login for user
sudo raspi-config
# Navigate to: System Options -> Boot / Auto Login -> Desktop Autologin

# Make kiosk script executable
chmod +x /home/jeffery/alarm-clock/config/kiosk.sh

# Create autostart directory if it doesn't exist
mkdir -p ~/.config/autostart

# Copy desktop file
cp /home/jeffery/alarm-clock/config/kiosk.desktop ~/.config/autostart/

# Configure display rotation for portrait mode (if needed)
# Edit /boot/config.txt:
sudo nano /boot/config.txt

# Add for 90-degree rotation (portrait):
display_rotate=1
# Or for 270-degree rotation:
# display_rotate=3
```

### 6. Configure Display Settings

```bash
# Disable screen blanking permanently
sudo nano /etc/lightdm/lightdm.conf

# Find [Seat:*] section and add:
# xserver-command=X -s 0 -dpms
```

### 6a. Configure Touchscreen Calibration

If the touchscreen coordinates don't align with the display (e.g., touching left edge moves cursor to top), you need to apply a transformation matrix.

```bash
# Check your touchscreen device
DISPLAY=:0 xinput list

# For a display rotated 90° clockwise (right), apply this transformation:
DISPLAY=:0 xinput set-prop "10-005d Goodix Capacitive TouchScreen" 'Coordinate Transformation Matrix' 0 1 0 -1 0 1 0 0 1

# Test the touchscreen - it should now be aligned

# Make it permanent by creating an X11 config file:
sudo mkdir -p /etc/X11/xorg.conf.d
sudo nano /etc/X11/xorg.conf.d/40-goodix-touchscreen.conf

# Add this content:
Section "InputClass"
    Identifier "Goodix Capacitive TouchScreen"
    MatchProduct "Goodix Capacitive TouchScreen"
    MatchDevicePath "/dev/input/event*"
    # Rotate touchscreen 90 degrees clockwise to match display rotation
    Option "TransformationMatrix" "0 1 0 -1 0 1 0 0 1"
EndSection

# Save and exit. The kiosk.sh script also applies this automatically.
```

**Transformation matrices for different rotations:**
- Normal (0°): `1 0 0 0 1 0 0 0 1`
- Right (90° CW): `0 1 0 -1 0 1 0 0 1`
- Inverted (180°): `-1 0 1 0 -1 1 0 0 1`
- Left (270° CW): `0 -1 1 1 0 0 0 0 1`

### 7. Configure SSH Welcome Message

```bash
# Make MOTD script executable
chmod +x /home/jeffery/alarm-clock/config/motd.sh

# Add to .bashrc
echo '/home/jeffery/alarm-clock/config/motd.sh' >> ~/.bashrc

# Or create custom MOTD
sudo ln -sf /home/jeffery/alarm-clock/config/motd.sh /etc/profile.d/alarm-clock-motd.sh
```

### 8. Add Custom Font

```bash
# Copy your custom TTF font to:
cp /path/to/your/custom-clock.ttf /home/jeffery/alarm-clock/assets/fonts/

# Or install system-wide:
sudo cp /path/to/your/custom-clock.ttf /usr/share/fonts/truetype/
sudo fc-cache -f -v
```

### 9. Upload Initial Sound Files

```bash
# Copy some MP3 files to the sounds directory
cp /path/to/alarm1.mp3 /home/jeffery/alarm-clock/assets/sounds/

# Or use the web admin interface at:
# http://<raspberry-pi-ip>:3000/admin
```

### 10. Final Reboot

```bash
sudo reboot
```

## Testing

After reboot, the system should:

1. Auto-login to the desktop
2. Start the alarm-clock server automatically
3. Launch Chromium in kiosk mode displaying the clock
4. Show the custom MOTD when you SSH in

## Accessing the Interfaces

### Clock Display (on device)
- Shown automatically in kiosk mode at: http://localhost:3000/display

### Admin Interface (from any device on network)
- Open browser to: http://<raspberry-pi-ip>:3000/admin
- Add alarms, upload MP3s, adjust settings

### Find your Raspberry Pi IP:
```bash
hostname -I
```

## Troubleshooting

### Server won't start
```bash
# Check logs
sudo journalctl -u alarm-clock.service -n 50

# Verify Node.js works
node --version

# Check if port 3000 is available
sudo netstat -tulpn | grep 3000
```

### No audio
```bash
# Test audio directly
speaker-test -t wav -c 2

# Check volume
amixer get Master

# Increase volume
amixer set Master 80%

# Test with mpg123
mpg123 /path/to/test.mp3
```

### Display not rotating
```bash
# Check config
cat /boot/config.txt | grep display_rotate

# Try different values:
# 0 = normal
# 1 = 90 degrees
# 2 = 180 degrees
# 3 = 270 degrees
```

### Kiosk mode not launching
```bash
# Check autostart file
cat ~/.config/autostart/kiosk.desktop

# Test script manually
bash /home/jeffery/alarm-clock/config/kiosk.sh

# Check X display
echo $DISPLAY
```

### Screen blanking
```bash
# Test immediately
xset s off
xset -dpms

# Verify settings
xset q | grep -A 5 "Screen Saver"
```

## Network Configuration

### Set Static IP (optional but recommended)
```bash
sudo nano /etc/dhcpcd.conf

# Add at the end:
# interface wlan0
# static ip_address=192.168.1.100/24
# static routers=192.168.1.1
# static domain_name_servers=192.168.1.1 8.8.8.8
```

### Enable mDNS (access via hostname.local)
```bash
sudo apt install avahi-daemon
sudo systemctl enable avahi-daemon
sudo systemctl start avahi-daemon

# Now accessible at: http://alarmclock.local:3000/admin
```

## Maintenance

### Update the application
```bash
cd /home/jeffery/alarm-clock
git pull  # if using git
# Rebuild and restart as above
```

### Backup alarms database
```bash
cp /home/jeffery/alarm-clock/server/data/alarms.db ~/alarm-backup-$(date +%Y%m%d).db
```

### View server logs
```bash
sudo journalctl -u alarm-clock.service -f
```

### Restart server
```bash
sudo systemctl restart alarm-clock.service
```

## Security Considerations

For production use, consider adding:

1. Basic authentication to admin interface
2. HTTPS with self-signed certificate
3. Firewall rules to restrict admin access
4. Regular backups of alarm configurations

## Performance Optimization

```bash
# Reduce memory usage
sudo apt remove --purge wolfram-engine scratch scratch2 sonic-pi
sudo apt autoremove
sudo apt clean

# Disable unnecessary services
sudo systemctl disable bluetooth
```

## Support

Check logs for issues:
- Server logs: `sudo journalctl -u alarm-clock.service`
- System logs: `sudo journalctl -xe`
- Chrome logs: `~/.config/chromium/`

