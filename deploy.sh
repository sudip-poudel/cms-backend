#!/bin/bash

set -euo pipefail

log() {
  echo "[INFO] $1"
}

error_exit() {
  echo "[ERROR] $1" >&2
  exit 1
}

# Validate required env vars
: "${APP_NAME:?Please set APP_NAME}"

log "Starting deployment of $APP_NAME..."

# NVM Setup
export NVM_DIR="$HOME/.nvm"
if [ ! -d "$NVM_DIR" ]; then
  log "Installing NVM..."
  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
fi

# pull the latest code from the repository
log "Pulling latest code from repository..."
git pull origin main || error_exit "Failed to pull latest code from repository"

# Load nvm
# shellcheck disable=SC1091
source "$NVM_DIR/nvm.sh"

log "Installing Node.js 20 LTS..."
nvm install 20
nvm use 20

# Install yarn via npm if not available
if ! command -v yarn >/dev/null 2>&1; then
  log "Installing yarn via npm..."
  npm install -g yarn
fi

# Install pm2 via npm if not available
if ! command -v pm2 >/dev/null 2>&1; then
  log "Installing pm2 via npm..."
  npm install -g pm2
fi

# Install only production dependencies
log "Installing production dependencies..."
yarn install --frozen-lockfile

# pm2 delete "$APP_NAME" || true

# Build the app
log "Building the app..."
yarn build

log "Running migrations..."
npx mikro-orm schema:update --run

# Restart app using PM2
log "Starting or restarting app with PM2..."
# pm2 start dist/main.js --name "$APP_NAME" --watch --ignore-watch="node_modules" --env production
pm2 reload $APP_NAME

# Save PM2 process list
log "Saving PM2 process list..."
pm2 save

log "Deployment of $APP_NAME completed successfully."
