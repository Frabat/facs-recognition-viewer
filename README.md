# HTTP Stream MQTT Viewer

A React web application that displays an HTTP video stream with real-time MQTT message overlay.

## Features

- 📹 **Native HTTP streaming** - Direct browser support, no proxy needed!
- 🎬 **Simple setup** - Just provide the HTTP stream URL
- 📡 **MQTT integration** - Displays latest messages in real-time
- 🎨 **Modern UI** - Clean, responsive design with overlay
- 🔄 **Auto-reconnect** - Handles connection drops gracefully
- ⚡ **Real-time updates** - Instant message display
- 🌐 **Universal compatibility** - Works on all modern browsers

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- MQTT broker accessible via WebSocket
- HTTP video stream (your camera at http://192.168.1.163:8081/video)

## Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd rtsp-mqtt-viewer
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000`

## Video Stream Setup

✅ **Your camera streams directly over HTTP - no proxy or conversion needed!**

Your camera is accessible at: `http://192.168.1.163:8081/video`

### How It Works

The camera provides an HTTP stream that works natively in all modern browsers using the standard HTML5 `<video>` element. This is the simplest possible setup!

**Authentication:**
The camera requires HTTP Basic Authentication. The application will automatically construct an authenticated URL in the format:
```
http://username:password@192.168.1.163:8081/video
```

**Benefits:**
- No WebSocket proxy needed
- No FFmpeg conversion required
- No Streamedian or special libraries
- Works on all devices and browsers
- Built-in HTTP Basic Auth support
- Low latency
- Simple configuration

### MJPEG Format

Your camera streams in **MJPEG** (Motion JPEG) format - a sequence of JPEG images sent as a multipart HTTP stream.

**Why MJPEG is Perfect for IP Cameras:**
- Works natively in all browsers using a simple `<img>` tag
- No complex video codecs needed
- Frame-by-frame compression (each frame is independent)
- Easy to decode and display
- Reliable and simple protocol
- Supported everywhere (desktop, mobile, tablets)

**Technical Details:**
The camera sends a multipart HTTP response with boundary markers like:
```
--BoundaryString
Content-type: image/jpeg
Content-Length: 28923

[JPEG image data]
--BoundaryString
Content-type: image/jpeg
...
```

Browsers automatically parse this stream and continuously update the image!

## MQTT Broker Setup

The application expects an MQTT broker accessible via WebSocket on `ws://localhost:9001`.

### Option 1: Mosquitto

1. **Install Mosquitto:**
   ```bash
   # macOS
   brew install mosquitto
   
   # Linux
   sudo apt install mosquitto mosquitto-clients
   ```

2. **Configure WebSocket support** (`/usr/local/etc/mosquitto/mosquitto.conf`):
   ```conf
   listener 1883
   protocol mqtt
   
   listener 9001
   protocol websockets
   ```

3. **Start Mosquitto:**
   ```bash
   mosquitto -c /usr/local/etc/mosquitto/mosquitto.conf
   ```

4. **Test publishing a message:**
   ```bash
   mosquitto_pub -h localhost -t "test/topic" -m "Hello from MQTT!"
   ```

### Option 2: Docker Mosquitto

```bash
docker run -it -p 1883:1883 -p 9001:9001 \
  -v $(pwd)/mosquitto.conf:/mosquitto/config/mosquitto.conf \
  eclipse-mosquitto
```

**mosquitto.conf:**
```conf
listener 1883
protocol mqtt

listener 9001
protocol websockets
allow_anonymous true
```

### Option 3: HiveMQ Cloud

Use a cloud-based MQTT broker:
1. Sign up at https://www.hivemq.com/mqtt-cloud-broker/
2. Update the broker URL in `src/App.jsx`

## Configuration

### Changing RTSP URL

Edit `src/App.jsx`:

```javascript
const rtspUrl = 'rtsp://YOUR_IP:PORT/YOUR_STREAM';
```

### Changing MQTT Broker

Edit `src/App.jsx`:

```javascript
const mqttBrokerUrl = 'ws://YOUR_BROKER:PORT';
```

### Subscribing to Specific Topics

The application allows you to configure the MQTT topic when connecting. By default, it subscribes to all topics (`#`).

## Usage

1. **Start the application:**
   ```bash
   npm run dev
   ```

2. **Configure video stream:**
   - The default HTTP stream URL is already configured: `http://192.168.1.163:8081/video`
   - Enter your camera's username and password
   - Click "Load Stream" to start viewing

3. **Configure MQTT:**
   - Click on the MQTT configuration panel
   - Enter the topic to subscribe (or use `#` for all)
   - Click "Connect to MQTT"

4. **View messages:**
   - Messages will appear in the top-right overlay
   - Only the latest message is displayed
   - JSON payloads are automatically formatted

## Project Structure

```
rtsp-mqtt-viewer/
├── src/
│   ├── components/
│   │   ├── VideoStream.jsx        # MJPEG streaming component
│   │   ├── VideoStream.css
│   │   ├── MQTTOverlay.jsx        # MQTT message overlay
│   │   └── MQTTOverlay.css
│   ├── App.jsx                     # Main application
│   ├── App.css
│   ├── main.jsx                    # Entry point
│   └── index.css                   # Global styles
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

## Building for Production

```bash
npm run build
```

The optimized build will be in the `dist/` directory.

To preview the production build:

```bash
npm run preview
```

## Troubleshooting

### Video Not Playing

- **Check credentials:** Verify username and password are correct
- **Check network:** Ensure your computer can reach the camera at `http://192.168.1.163:8081/video`
- **Check camera:** Verify the camera is powered on and connected to the network
- **Test in browser:** Try opening `http://username:password@192.168.1.163:8081/video` directly in your browser
- **Check URL:** Ensure the stream URL is correct
- **Check format:** Verify the stream format is supported by your browser
- **Check console:** Look for error messages in browser developer console (401 errors indicate authentication failure)
- **Check CORS:** Some cameras may require CORS configuration for cross-origin requests

### MQTT Not Connecting

- **Check WebSocket support:** Broker must support WebSocket protocol
- **Check URL:** Ensure `ws://` protocol (not `mqtt://`)
- **Check port:** Default WebSocket port is usually 9001
- **Check firewall:** Ensure port is not blocked

### Messages Not Appearing

- **Check topic:** Ensure you're subscribed to the correct topic
- **Check broker:** Verify messages are being published
- **Check console:** Look for connection/subscription errors

## Technologies Used

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **MQTT.js** - MQTT client for WebSocket
- **HTML5 Image** - Native MJPEG stream display
- **HTTP Basic Auth** - Camera authentication

## License

MIT

## Support

For issues and questions:
- Check the browser console for errors
- Test the HTTP stream URL directly in your browser
- Verify your camera is accessible on the network
- Ping the camera: `ping 192.168.1.163`
- Ensure MQTT broker supports WebSockets
- Test MQTT separately using mosquitto_sub/pub

## Future Enhancements

- [ ] Multiple video stream support
- [ ] Message history with scrollable list
- [ ] Custom styling themes
- [ ] Recording functionality
- [ ] PTZ camera controls
- [ ] Multiple MQTT topic subscriptions
- [ ] Message filtering and search

