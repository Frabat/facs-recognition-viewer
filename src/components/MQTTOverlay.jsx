import React, { useEffect, useState, useRef } from 'react';
import mqtt from 'mqtt';
import './MQTTOverlay.css';

const MQTTOverlay = ({ brokerUrl, onMessage, onStatusChange, message, connectionStatus }) => {
  const [client, setClient] = useState(null);
  const [isConfiguring, setIsConfiguring] = useState(true);
  const [topic, setTopic] = useState('#'); // Subscribe to all topics by default
  const [lastMessage, setLastMessage] = useState(null);
  const [topicInput, setTopicInput] = useState('#');
  const clientRef = useRef(null);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (clientRef.current) {
        clientRef.current.end();
      }
    };
  }, []);

  const connectToMQTT = () => {
    try {
      onStatusChange('connecting');
      
      const mqttClient = mqtt.connect(brokerUrl, {
        reconnectPeriod: 5000,
        connectTimeout: 10000,
      });

      mqttClient.on('connect', () => {
        console.log('Connected to MQTT broker');
        onStatusChange('connected');
        
        // Subscribe to the topic
        mqttClient.subscribe(topic, (err) => {
          if (err) {
            console.error('Subscription error:', err);
          } else {
            console.log(`Subscribed to topic: ${topic}`);
          }
        });
      });

      mqttClient.on('message', (receivedTopic, payload) => {
        const messageData = {
          topic: receivedTopic,
          payload: payload.toString(),
          timestamp: new Date().toISOString(),
        };
        
        console.log('Received message:', messageData);
        setLastMessage(messageData);
        onMessage(messageData);
      });

      mqttClient.on('error', (error) => {
        console.error('MQTT error:', error);
        onStatusChange('error');
      });

      mqttClient.on('disconnect', () => {
        console.log('Disconnected from MQTT broker');
        onStatusChange('disconnected');
      });

      mqttClient.on('reconnect', () => {
        console.log('Reconnecting to MQTT broker...');
        onStatusChange('reconnecting');
      });

      setClient(mqttClient);
      clientRef.current = mqttClient;
      setIsConfiguring(false);
    } catch (error) {
      console.error('Failed to connect to MQTT broker:', error);
      onStatusChange('error');
    }
  };

  const handleConnect = () => {
    setTopic(topicInput);
    connectToMQTT();
  };

  const handleDisconnect = () => {
    if (clientRef.current) {
      clientRef.current.end();
      setClient(null);
      clientRef.current = null;
      onStatusChange('disconnected');
      setIsConfiguring(true);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'connected':
        return '#4ade80';
      case 'connecting':
      case 'reconnecting':
        return '#fbbf24';
      case 'error':
        return '#ef4444';
      case 'disconnected':
        return '#9ca3af';
      default:
        return '#9ca3af';
    }
  };

  const formatTimestamp = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Extract top 3 emotions and FACS from the payload
  const formatPayload = (payload) => {
    try {
      const parsed = JSON.parse(payload);
      
      // Check if this is a face analysis result with emotions
      if (parsed.results && Array.isArray(parsed.results) && parsed.results.length > 0) {
        const firstResult = parsed.results[0];
        
        if (firstResult.emotions && firstResult.emotions.top_3) {
          // Sort FACS by evidence score and get top 3
          let topFacs = [];
          if (firstResult.facs && Array.isArray(firstResult.facs)) {
            topFacs = [...firstResult.facs]
              .sort((a, b) => b.evidence - a.evidence)
              .slice(0, 3);
          }

          return {
            type: 'emotions',
            top3Emotions: firstResult.emotions.top_3,
            top3Facs: topFacs,
            faceId: firstResult.face_id,
            timestamp: parsed.batch_timestamp
          };
        }
      }
      
      // Fallback to regular JSON display
      return {
        type: 'json',
        data: JSON.stringify(parsed, null, 2)
      };
    } catch {
      return {
        type: 'text',
        data: payload
      };
    }
  };

  return (
    <div className="mqtt-overlay">
      {isConfiguring ? (
        <div className="mqtt-config">
          <div className="config-box">
            <h3>MQTT Configuration</h3>
            <div className="broker-info">
              <strong>Broker:</strong> <code>{brokerUrl}</code>
            </div>
            <div className="input-group">
              <label htmlFor="topic">Topic to subscribe:</label>
              <input
                id="topic"
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="# for all topics"
                className="topic-input"
              />
              <small>Use '#' for all topics, or specify a topic like 'sensor/data'</small>
            </div>
            <button onClick={handleConnect} className="connect-button">
              Connect to MQTT
            </button>
          </div>
        </div>
      ) : (
        <div className="message-display">
          <div className="status-bar">
            <div className="status-indicator">
              <span 
                className="status-dot" 
                style={{ backgroundColor: getStatusColor(connectionStatus.mqtt) }}
              />
              <span className="status-text">
                MQTT: {connectionStatus.mqtt}
              </span>
            </div>
            <button onClick={handleDisconnect} className="disconnect-button">
              Disconnect
            </button>
          </div>
          
          {lastMessage ? (
            <div className="message-content">
              <div className="message-header">
                <span className="message-topic">{lastMessage.topic}</span>
                <span className="message-time">{formatTimestamp(lastMessage.timestamp)}</span>
              </div>
              <div className="message-payload">
                {(() => {
                  const formatted = formatPayload(lastMessage.payload);
                  
                  if (formatted.type === 'emotions') {
                    return (
                      <div className="analysis-display">
                        <div className="emotions-display">
                          <div className="section-label">EMOTIONS</div>
                          {formatted.top3Emotions.map((emotion, idx) => (
                            <div key={idx} className={`emotion-item ${idx === 0 ? 'primary' : 'secondary'}`}>
                              <div className="item-content">
                                <div className="item-name">{emotion.name}</div>
                                <div className="item-score">{(emotion.score * 100).toFixed(0)}%</div>
                              </div>
                              {idx === 0 && (
                                <div className="confidence-bar">
                                  <div 
                                    className="confidence-fill emotion-fill" 
                                    style={{ width: `${emotion.score * 100}%` }}
                                  ></div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>

                        {formatted.top3Facs.length > 0 && (
                          <div className="facs-display">
                            <div className="section-label">FACIAL ACTIONS</div>
                            {formatted.top3Facs.map((fac, idx) => (
                              <div key={idx} className={`facs-item ${idx === 0 ? 'primary' : 'secondary'}`}>
                                <div className="item-content">
                                  <div className="item-name">{fac.action_unit}</div>
                                  <div className="item-score">{(fac.evidence * 100).toFixed(0)}%</div>
                                </div>
                                {idx === 0 && (
                                  <div className="confidence-bar">
                                    <div 
                                      className="confidence-fill facs-fill" 
                                      style={{ width: `${fac.evidence * 100}%` }}
                                    ></div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  } else if (formatted.type === 'json') {
                    return <pre>{formatted.data}</pre>;
                  } else {
                    return <pre>{formatted.data}</pre>;
                  }
                })()}
              </div>
            </div>
          ) : (
            <div className="no-message">
              <p>Waiting for messages...</p>
              <p className="subscribed-topic">Subscribed to: <code>{topic}</code></p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MQTTOverlay;

