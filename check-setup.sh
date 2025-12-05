#!/bin/bash

echo "🔍 Checking RTSP MQTT Viewer Setup..."
echo ""

# Check if Node.js is installed
if command -v node &> /dev/null
then
    echo "✅ Node.js: $(node --version)"
else
    echo "❌ Node.js: Not installed"
    echo "   Install from: https://nodejs.org/"
fi

# Check if npm is installed
if command -v npm &> /dev/null
then
    echo "✅ npm: $(npm --version)"
else
    echo "❌ npm: Not installed"
fi

# Check if dependencies are installed
if [ -d "node_modules" ]; then
    echo "✅ Dependencies: Installed"
else
    echo "⚠️  Dependencies: Not installed"
    echo "   Run: npm install"
fi

echo ""
echo "🔌 Checking Services..."
echo ""

# Check if MQTT broker is running on port 9001
if nc -z localhost 9001 2>/dev/null; then
    echo "✅ MQTT WebSocket: Running on port 9001"
else
    echo "❌ MQTT WebSocket: Not running on port 9001"
    echo "   See QUICKSTART.md for setup instructions"
fi

# Check if any stream server is running on common ports
if nc -z localhost 8888 2>/dev/null; then
    echo "✅ HLS Stream Server: Running on port 8888"
elif nc -z localhost 8889 2>/dev/null; then
    echo "✅ WebRTC Stream Server: Running on port 8889"
elif nc -z localhost 8554 2>/dev/null; then
    echo "⚠️  RTSP Server: Running on port 8554 (needs conversion)"
    echo "   RTSP must be converted to HLS/WebRTC for browser"
else
    echo "❌ Stream Server: Not detected"
    echo "   See QUICKSTART.md for MediaMTX setup"
fi

echo ""
echo "📝 Next Steps:"
echo ""

if [ ! -d "node_modules" ]; then
    echo "1. Run: npm install"
else
    if ! nc -z localhost 9001 2>/dev/null; then
        echo "1. Start MQTT broker (see QUICKSTART.md)"
    fi
    if ! nc -z localhost 8888 2>/dev/null && ! nc -z localhost 8889 2>/dev/null; then
        echo "2. Start stream proxy server (see QUICKSTART.md)"
    fi
    echo "3. Run: npm run dev"
    echo "4. Open: http://localhost:3000"
fi

echo ""
echo "📚 Documentation:"
echo "   - QUICKSTART.md - Quick setup guide"
echo "   - README.md - Full documentation"
echo ""

