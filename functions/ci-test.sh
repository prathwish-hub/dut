#!/usr/bin/env bash
set -e

echo "🚀 Starting DU-TTES Full Stack Tests"

firebase emulators:start --only firestore,functions,auth --import=./emulator-data --export-on-exit=./emulator-data &
PID=$!
sleep 8

npm run test
npm run test:functions

kill $PID
echo "✅ All Tests Passed Successfully"
