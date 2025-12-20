#!/bin/bash

echo "🚀 Starting Collabzy Backend Server..."
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    echo "Please create a .env file first."
    exit 1
fi

# Check if node_modules exists
if [ ! -d node_modules ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "✨ Starting server on port 3001..."
echo "📡 API will be available at: http://localhost:3001"
echo "📖 API Docs: http://localhost:3001/"
echo ""
echo "Press Ctrl+C to stop the server"
echo "─────────────────────────────────────"
echo ""

npm run dev

