#!/bin/bash
echo "🧪 Running Test Suite..."

echo "☕ Testing Backend..."
cd EthicalEngine && ./mvnw test && cd ..

echo "⚛️ Testing Frontend..."
cd ethical-engine-ui && npm test && cd ..

echo "🏁 Testing Complete."
