#!/bin/bash

# Backup script for alarm clock database and sounds

BACKUP_DIR="$HOME/alarm-clock-backups"
DATE=$(date +%Y%m%d-%H%M%S)

mkdir -p "$BACKUP_DIR"

echo "Creating backup: $DATE"

# Backup database
if [ -f "/home/jeffery/alarm-clock/server/data/alarms.db" ]; then
    cp /home/jeffery/alarm-clock/server/data/alarms.db "$BACKUP_DIR/alarms-$DATE.db"
    echo "✓ Database backed up"
fi

# Backup sounds
if [ -d "/home/jeffery/alarm-clock/assets/sounds" ]; then
    tar -czf "$BACKUP_DIR/sounds-$DATE.tar.gz" -C /home/jeffery/alarm-clock/assets sounds/
    echo "✓ Sounds backed up"
fi

# Clean up old backups (keep last 7 days)
find "$BACKUP_DIR" -name "alarms-*.db" -mtime +7 -delete
find "$BACKUP_DIR" -name "sounds-*.tar.gz" -mtime +7 -delete

echo "Backup complete: $BACKUP_DIR"
ls -lh "$BACKUP_DIR" | tail -5

