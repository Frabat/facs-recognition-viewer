import React, { useState, useEffect, useRef } from 'react';
import VideoStream from './components/VideoStream';
import MQTTOverlay from './components/MQTTOverlay';
import './App.css';

function App() {
  const appContainerRef = useRef(null);
  const [mqttMessage, setMqttMessage] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState({
    video: 'disconnected',
    mqtt: 'disconnected'
  });
  const [isFullscreen, setIsFullscreen] = useState(false);

  // HTTP stream URL (camera streams natively over HTTP)
  const httpStreamUrl = 'http://192.168.1.163:8081/video';
  
  // MQTT broker URL
  const mqttBrokerUrl = 'ws://localhost:9001';

  const handleMqttMessage = (message) => {
    setMqttMessage(message);
  };

  const handleMqttStatus = (status) => {
    setConnectionStatus(prev => ({ ...prev, mqtt: status }));
  };

  const handleVideoStatus = (status) => {
    setConnectionStatus(prev => ({ ...prev, video: status }));
  };

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      try {
        await appContainerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } catch (err) {
        console.error('Error entering fullscreen:', err);
      }
    } else {
      try {
        await document.exitFullscreen();
        setIsFullscreen(false);
      } catch (err) {
        console.error('Error exiting fullscreen:', err);
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  return (
    <div className="app-container" ref={appContainerRef}>
      <MQTTOverlay
        brokerUrl={mqttBrokerUrl}
        onMessage={handleMqttMessage}
        onStatusChange={handleMqttStatus}
        message={mqttMessage}
        connectionStatus={connectionStatus}
      />
      <VideoStream
        rtspUrl={httpStreamUrl}
        onStatusChange={handleVideoStatus}
        onToggleFullscreen={toggleFullscreen}
        isFullscreen={isFullscreen}
      />
    </div>
  );
}

export default App;

