#!/usr/bin/env bash
set -e

echo "🚀 Starting DU-TTES Full Stack Tests"

# Start Firebase Emulator
firebase emulators:start --only firestore,functions,auth --import=./emulator-data --export-on-exit=./emulator-data &
EMULATOR_PID=$!

# Wait for startup
sleep 10

echo "🧪 Running Firestore Security Rules Tests..."
npm run test || { echo "❌ Firestore Rules Tests Failed"; kill $EMULATOR_PID; exit 1; }

echo "⚙️ Running Cloud Function Tests..."
npm run test:functions || { echo "❌ Function Tests Failed"; kill $EMULATOR_PID; exit 1; }

echo "✅ All Tests Passed!"
kill $EMULATOR_PID
