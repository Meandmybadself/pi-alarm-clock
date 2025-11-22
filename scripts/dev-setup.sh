#!/bin/bash

echo "Raspberry Pi Alarm Clock - Development Setup"
echo "============================================="
echo ""

# Check for required tools
command -v node >/dev/null 2>&1 || { echo "Error: Node.js is not installed. Install it first."; exit 1; }
command -v pnpm >/dev/null 2>&1 || { echo "Error: pnpm is not installed. Run: npm install -g pnpm"; exit 1; }

cd /home/jeffery/alarm-clock

echo "Installing server dependencies..."
cd server
pnpm install
mkdir -p data assets/sounds

echo "Installing display UI dependencies..."
cd ../client/display
pnpm install

echo "Installing admin UI dependencies..."
cd ../client/admin
pnpm install

cd /home/jeffery/alarm-clock

echo ""
echo "Setup complete! You can now run:"
echo ""
echo "Development mode:"
echo "  cd server && pnpm run dev"
echo "  cd client/display && pnpm run dev"
echo "  cd client/admin && pnpm run dev"
echo ""
echo "Production build:"
echo "  ./scripts/build-all.sh"
echo ""

