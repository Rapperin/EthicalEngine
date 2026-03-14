#!/bin/bash
# Multi-stack development script

echo "🚀 Starting Ethical Decision Engine Ecosystem..."

# Check for .env files
if [ ! -f "EthicalEngine/.env" ]; then
    echo "⚠️ Warning: EthicalEngine/.env not found. Copying from .env.example..."
    cp EthicalEngine/.env.example EthicalEngine/.env
fi

if [ ! -f "ethical-engine-ui/.env" ]; then
    echo "⚠️ Warning: ethical-engine-ui/.env not found. Creating default..."
    echo "VITE_API_URL=http://localhost:8080/api" > ethical-engine-ui/.env
fi

docker-compose -f infra/docker-compose.dev.yml up --build
