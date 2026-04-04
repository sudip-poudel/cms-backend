#!/bin/bash

set -euo pipefail

log() {
  echo "[INFO] $1"
}

error_exit() {
  echo "[ERROR] $1" >&2
  exit 1
}

# pull the latest code from the repository
log "Pulling latest code from repository..."
git pull origin main || error_exit "Failed to pull latest code from repository"

# Install only production dependencies
log "Installing production dependencies..."
yarn install --frozen-lockfile

# Build the app
log "Building the app..."
yarn build

log "Running migrations..."
npx mikro-orm schema:update --run

# Restart app using PM2
log "Starting or restarting app with PM2..."
# pm2 start dist/main.js --name "$APP_NAME" --watch --ignore-watch="node_modules" --env production
pm2 reload CMS

log "Deployment of CMS completed successfully."
