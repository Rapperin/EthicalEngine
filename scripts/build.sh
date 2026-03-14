#!/bin/bash
# Robust Build Script

set -e # Exit on error

echo "🛠️ Building Ethical Decision Engine Stack..."

# Backend Build
echo "📦 Building Backend (EthicalEngine)..."
(cd EthicalEngine && ./mvnw clean package -DskipTests)

# Frontend Build
echo "🎨 Building Frontend (ethical-engine-ui)..."
(cd ethical-engine-ui && npm install && npm run build)

echo "✅ Full Stack Build Complete."
