# Raspberry Pi Children's Alarm Clock

A custom alarm clock built on Raspberry Pi 3 with a 7" touchscreen display, designed specifically for children with a beautiful, easy-to-use interface.

## Features

- **Full-Screen Clock Display**: Large, easy-to-read time with custom fonts
- **Visual Alarm Indicators**: Screen flashes and animations when alarms trigger
- **Multiple Alarms**: Set different alarms for different days of the week
- **Custom Sounds**: Upload your own MP3 files for alarm sounds
- **Gradual Wake-Up**: Optional volume fade-in for gentle waking
- **Touch Controls**: Large, child-friendly buttons for snooze and dismiss
- **Web Admin Interface**: Manage alarms and settings from any device
- **Auto-Start**: Boots directly into clock display
- **Reliable**: Runs as a system service with automatic restart

## Hardware Requirements

- Raspberry Pi 3 Model B or newer
- Raspberry Pi Touch Display 2 (7" 720x1280)
- Speaker with amplifier (recommended: I2S DAC HAT)
- MicroSD card (16GB minimum)
- USB-C power supply

## Quick Start

See [SETUP.md](docs/SETUP.md) for detailed installation instructions.

```bash
# 1. Clone or copy project to Raspberry Pi
cd /home/jeffery/alarm-clock

# 2. Install dependencies and build
./scripts/build-all.sh

# 3. Configure system services
./scripts/install-services.sh

# 4. Reboot
sudo reboot
```

## Architecture

- **Backend**: Node.js/Express server with SQLite database
- **Display UI**: React application running in Chromium kiosk mode
- **Admin UI**: React web application for remote configuration
- **Audio**: mpg123 player with ALSA volume control
- **Scheduling**: node-cron for alarm triggering
- **Real-time Updates**: WebSocket connection for instant notifications

## Project Structure

```
alarm-clock/
├── server/              # Backend Node.js server
│   ├── src/
│   │   ├── index.ts     # Main server entry
│   │   ├── routes/      # API endpoints
│   │   ├── services/    # Core services
│   │   └── types/       # TypeScript types
│   └── data/            # SQLite database (created on first run)
├── client/
│   ├── display/         # Clock display UI
│   └── admin/           # Admin web interface
├── assets/
│   ├── fonts/           # Custom clock font (TTF)
│   └── sounds/          # Uploaded MP3 files
├── config/              # System configuration files
└── docs/                # Documentation
```

## Usage

### Clock Display

The clock display runs automatically on the Raspberry Pi touchscreen:

- Shows current time with seconds
- Displays next scheduled alarm
- When alarm triggers:
  - Screen flashes red
  - Large "ALARM!" message appears
  - Touch "Dismiss" to stop alarm
  - Touch "Snooze" to snooze (default 9 minutes)

### Admin Interface

Access from any device on the same network:

1. Find your Raspberry Pi's IP: `hostname -I`
2. Open browser to: `http://<ip-address>:3000/admin`

Features:
- Add/edit/delete alarms
- Set alarm time and days of week
- Enable/disable alarms with toggle
- Upload MP3 sound files
- Adjust volume and fade-in settings
- Configure snooze duration
- Control display brightness

## API Endpoints

### Alarms
- `GET /api/alarms` - List all alarms
- `POST /api/alarms` - Create new alarm
- `GET /api/alarms/:id` - Get alarm details
- `PUT /api/alarms/:id` - Update alarm
- `DELETE /api/alarms/:id` - Delete alarm
- `GET /api/alarms/next/scheduled` - Get next alarm
- `POST /api/alarms/:id/dismiss` - Dismiss active alarm
- `POST /api/alarms/:id/snooze` - Snooze active alarm

### Settings
- `GET /api/settings` - Get current settings
- `PUT /api/settings` - Update settings

### Sounds
- `GET /api/upload/sounds` - List uploaded sounds
- `POST /api/upload` - Upload MP3 file
- `DELETE /api/upload/sounds/:filename` - Delete sound

### WebSocket
- `ws://localhost:3000/ws` - Real-time events

## Configuration

### Environment Variables

Create a `.env` file in the `server` directory:

```
PORT=3000
NODE_ENV=production
```

### Settings (adjustable via admin UI)

- **Volume**: 0-100% (default: 50%)
- **Fade-In Duration**: 0-60 seconds (default: 30s)
- **Snooze Duration**: 1-30 minutes (default: 9 minutes)
- **Display Brightness**: 10-100% (default: 100%)

## Troubleshooting

See [SETUP.md](docs/SETUP.md#troubleshooting) for common issues and solutions.

### Quick Checks

```bash
# Check server status
sudo systemctl status alarm-clock.service

# View logs
sudo journalctl -u alarm-clock.service -f

# Test audio
speaker-test -t wav -c 2

# Restart service
sudo systemctl restart alarm-clock.service
```

## Development

### Local Development

```bash
# Terminal 1: Start server
cd server
pnpm install
pnpm run dev

# Terminal 2: Start display UI
cd client/display
pnpm install
pnpm run dev

# Terminal 3: Start admin UI
cd client/admin
pnpm install
pnpm run dev
```

Access:
- Display: http://localhost:5173
- Admin: http://localhost:5174
- API: http://localhost:3000/api

### Building for Production

```bash
# Build everything
./scripts/build-all.sh

# Or build individually:
cd server && pnpm run build
cd client/display && pnpm run build
cd client/admin && pnpm run build
```

## Customization

### Custom Font

1. Copy your TTF font to `assets/fonts/custom-clock.ttf`
2. Rebuild display UI
3. The font is automatically loaded via @font-face

### Custom Alarm Sounds

1. Prepare MP3 files
2. Upload via admin interface or copy to `assets/sounds/`
3. Select in alarm configuration

### Visual Themes

Edit `client/display/src/App.css` to customize colors, animations, and layout.

## Backup and Restore

### Backup

```bash
# Backup database
cp server/data/alarms.db ~/backup-$(date +%Y%m%d).db

# Backup sounds
tar -czf ~/sounds-backup.tar.gz assets/sounds/
```

### Restore

```bash
# Restore database
cp ~/backup-20241122.db server/data/alarms.db
sudo systemctl restart alarm-clock.service

# Restore sounds
tar -xzf ~/sounds-backup.tar.gz -C /home/jeffery/alarm-clock/
```

## Security Notes

This is designed for local network use. For production:

1. Add authentication to admin interface
2. Use HTTPS
3. Configure firewall rules
4. Regular backups
5. Keep system updated

## Contributing

This is a personal project, but feel free to fork and customize for your needs.

## License

MIT License - See LICENSE file for details

## Support

For issues or questions:
1. Check [SETUP.md](docs/SETUP.md) for troubleshooting
2. Review system logs: `sudo journalctl -u alarm-clock.service`
3. Test components individually

## Credits

Built with:
- Node.js & Express
- React & TypeScript
- Better-SQLite3
- mpg123
- Chromium

Designed for Raspberry Pi 3 with Pi Touch Display 2.

