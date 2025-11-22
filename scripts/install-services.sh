#!/bin/bash

set -e

echo "Installing Alarm Clock system services..."

# Install systemd service
echo "Installing systemd service..."
sudo cp /home/jeffery/alarm-clock/config/alarm-clock.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable alarm-clock.service
echo "✓ Systemd service installed and enabled"

# Make scripts executable
echo "Setting up kiosk mode..."
chmod +x /home/jeffery/alarm-clock/config/kiosk.sh
mkdir -p ~/.config/autostart
cp /home/jeffery/alarm-clock/config/kiosk.desktop ~/.config/autostart/
echo "✓ Kiosk mode configured"

# Setup MOTD
echo "Setting up SSH welcome message..."
chmod +x /home/jeffery/alarm-clock/config/motd.sh
if ! grep -q "alarm-clock/config/motd.sh" ~/.bashrc; then
    echo "/home/jeffery/alarm-clock/config/motd.sh" >> ~/.bashrc
fi
echo "✓ SSH MOTD configured"

echo ""
echo "Installation complete!"
echo ""
echo "Next steps:"
echo "1. Ensure audio hardware is configured (see docs/SETUP.md)"
echo "2. Add your custom font to assets/fonts/custom-clock.ttf"
echo "3. Start the service: sudo systemctl start alarm-clock.service"
echo "4. Check status: sudo systemctl status alarm-clock.service"
echo "5. Reboot to enable kiosk mode: sudo reboot"
echo ""
echo "After reboot, access admin interface at: http://$(hostname -I | awk '{print $1}'):3000/admin"

