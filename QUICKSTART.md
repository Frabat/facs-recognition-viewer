# Quick Start Guide

This guide will get you up and running in 5 minutes.

## Step 1: Install Dependencies (Done!)

```bash
npm install
```

✅ Already completed!

## Step 2: Set Up MQTT Broker

### Quick Option: Docker

```bash
# Create mosquitto config
cat > mosquitto.conf << EOF
listener 1883
protocol mqtt

listener 9001
protocol websockets
allow_anonymous true
EOF

# Run Mosquitto
docker run -d --name mqtt \
  -p 1883:1883 -p 9001:9001 \
  -v $(pwd)/mosquitto.conf:/mosquitto/config/mosquitto.conf \
  eclipse-mosquitto
```

### Test MQTT

```bash
# Install mosquitto clients if needed
brew install mosquitto  # macOS
# or
sudo apt install mosquitto-clients  # Linux

# Publish a test message
mosquitto_pub -h localhost -t "sensor/temperature" -m '{"value": 23.5, "unit": "celsius"}'
```

## Step 3: Set Up Video Stream Proxy

### Quick Option: MediaMTX

```bash
# Install MediaMTX
brew install mediamtx  # macOS

# Or download from: https://github.com/bluenviron/mediamtx/releases

# Run MediaMTX with default config
mediamtx
```

MediaMTX will automatically:
- Accept RTSP streams on port 8554
- Serve HLS on port 8888
- Serve WebRTC on port 8889

### Configure Your Camera

Make sure your camera is streaming to: `rtsp://192.168.1.163:8554/live`

Or update the camera IP in MediaMTX config.

## Step 4: Start the Application

```bash
npm run dev
```

The app will open at `http://localhost:3000`

## Step 5: Configure in Browser

1. **Video Stream:**
   - Enter your HLS URL: `http://localhost:8888/live`
   - Click "Load Stream"

2. **MQTT Connection:**
   - Topic: `#` (for all topics) or specific like `sensor/temperature`
   - Click "Connect to MQTT"

## Step 6: Test It!

Publish some MQTT messages:

```bash
# Temperature reading
mosquitto_pub -h localhost -t "sensor/temperature" -m '{"value": 23.5, "unit": "celsius"}'

# Status update
mosquitto_pub -h localhost -t "system/status" -m '{"status": "online", "uptime": 3600}'

# Simple text
mosquitto_pub -h localhost -t "alerts/motion" -m 'Motion detected in Zone A'
```

You should see the messages appear in the top-right overlay!

## Troubleshooting

### Video Not Playing?

1. Check MediaMTX is running: `ps aux | grep mediamtx`
2. Check RTSP stream is accessible: `ffplay rtsp://192.168.1.163:8554/live`
3. Try HLS URL directly in browser: `http://localhost:8888/live/index.m3u8`

### MQTT Not Connecting?

1. Check Mosquitto is running: `docker ps` or `ps aux | grep mosquitto`
2. Test connection: `mosquitto_sub -h localhost -t "#" -v`
3. Check WebSocket port 9001 is open: `netstat -an | grep 9001`

### Still Having Issues?

Check browser console (F12) for detailed error messages!

## What's Next?

- Customize the RTSP and MQTT URLs in `src/App.jsx`
- Adjust styling in the CSS files
- Add your own message formatting logic
- Deploy to production with `npm run build`

## Full Documentation

See [README.md](README.md) for complete documentation.

---

🎉 **Enjoy your RTSP + MQTT viewer!**

