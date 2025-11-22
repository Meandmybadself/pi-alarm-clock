#!/bin/bash

set -e

echo "Building Alarm Clock Server..."
cd /home/jeffery/alarm-clock/server
pnpm install
mkdir -p data assets/sounds
pnpm run build

echo "Building Display UI..."
cd /home/jeffery/alarm-clock/client/display
pnpm install
pnpm run build

echo "Building Admin UI..."
cd /home/jeffery/alarm-clock/client/admin
pnpm install
pnpm run build

echo "Copying built files..."
mkdir -p /home/jeffery/alarm-clock/server/client/display/dist
mkdir -p /home/jeffery/alarm-clock/server/client/admin/dist
cp -r /home/jeffery/alarm-clock/client/display/dist/* /home/jeffery/alarm-clock/server/client/display/dist/
cp -r /home/jeffery/alarm-clock/client/admin/dist/* /home/jeffery/alarm-clock/server/client/admin/dist/

echo "Build complete!"

