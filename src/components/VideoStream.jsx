import React, { useState, useRef, useEffect } from 'react';
import './VideoStream.css';

const VideoStream = ({ rtspUrl, onStatusChange, onToggleFullscreen, isFullscreen }) => {
  const imgRef = useRef(null);
  const [streamUrl, setStreamUrl] = useState('http://192.168.1.163:8081/video');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isConfiguring, setIsConfiguring] = useState(true);
  const [error, setError] = useState(null);
  const [authenticatedUrl, setAuthenticatedUrl] = useState('');

  const handleStreamUrlChange = (e) => {
    setStreamUrl(e.target.value);
  };

  const handleUsernameChange = (e) => {
    setUsername(e.target.value);
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
  };

  const handleKeyDown = (e) => {
    // Prevent form submission on Enter key
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  };

  const loadStream = (e) => {
    if (e) {
      e.preventDefault(); // Prevent form submission
    }
    if (streamUrl) {
      if (!username || !password) {
        setError('Username and password are required');
        return;
      }
      
      // Create the authenticated stream URL by embedding credentials
      // This is the simplest method for MJPEG streams
      try {
        const url = new URL(streamUrl);
        const finalUrl = `${url.protocol}//${encodeURIComponent(username)}:${encodeURIComponent(password)}@${url.host}${url.pathname}${url.search}`;
        setAuthenticatedUrl(finalUrl);
        setIsConfiguring(false);
        setError(null);
      } catch (err) {
        console.error('Invalid URL:', err);
        setError('Invalid stream URL format');
        return;
      }
    }
  };

  const reconfigure = () => {
    setIsConfiguring(true);
    onStatusChange('disconnected');
    setError(null);
  };

  useEffect(() => {
    if (!isConfiguring && imgRef.current && authenticatedUrl) {
      onStatusChange('connected');
      setError(null);

      const handleError = (e) => {
        console.error('Stream error:', e);
        
        // Provide more detailed error message
        let errorMsg = 'Unable to load MJPEG stream. ';
        
        // Check if it's likely an authentication issue
        if (username && password) {
          errorMsg += 'Please verify:\n• Credentials are correct\n• Camera is accessible on the network\n• No CORS restrictions (try accessing the URL directly in a new tab)';
        } else {
          errorMsg += 'Username and password are required.';
        }
        
        setError(errorMsg);
        onStatusChange('error');
      };

      imgRef.current.addEventListener('error', handleError);

      return () => {
        if (imgRef.current) {
          imgRef.current.removeEventListener('error', handleError);
        }
      };
    }
  }, [isConfiguring, authenticatedUrl, onStatusChange, username, password]);

  return (
    <div className="video-container">
      {isConfiguring ? (
        <div className="stream-config">
          <div className="config-panel">
            <h2>Video Stream Configuration</h2>
            <p className="info-text">
              Your camera streams <strong>MJPEG</strong> format - perfect for browsers!
            </p>
            <form onSubmit={loadStream} className="input-group">
              <label htmlFor="streamUrl">HTTP Stream URL:</label>
              <input
                id="streamUrl"
                type="text"
                placeholder="e.g., http://192.168.1.163:8081/video"
                value={streamUrl}
                onChange={handleStreamUrlChange}
                onKeyDown={handleKeyDown}
                className="stream-input"
              />
              
              <div className="auth-section">
                <h4>Authentication (Required)</h4>
                <div className="auth-fields">
                  <div className="auth-field">
                    <label htmlFor="username">Username:</label>
                    <input
                      id="username"
                      type="text"
                      placeholder="Enter username"
                      value={username}
                      onChange={handleUsernameChange}
                      onKeyDown={handleKeyDown}
                      className="stream-input"
                      autoComplete="username"
                    />
                  </div>
                  <div className="auth-field">
                    <label htmlFor="password">Password:</label>
                    <input
                      id="password"
                      type="password"
                      placeholder="Enter password"
                      value={password}
                      onChange={handlePasswordChange}
                      onKeyDown={handleKeyDown}
                      className="stream-input"
                      autoComplete="current-password"
                    />
                  </div>
                </div>
              </div>
              
              <button type="button" onClick={loadStream} className="load-button">
                Load Stream
              </button>
            </form>
            <div className="setup-instructions">
              <h3>HTTP Stream Setup:</h3>
              <p>
                Your camera streams over HTTP at <code>http://192.168.1.163:8081/video</code>.
                This works natively in the browser without any proxy!
              </p>
              <div className="feature-list">
                <h4>MJPEG Stream Features:</h4>
                <ul>
                  <li>✓ No proxy or conversion needed</li>
                  <li>✓ Native browser support</li>
                  <li>✓ Works on all devices</li>
                  <li>✓ Low latency streaming</li>
                  <li>✓ HTTP Basic Authentication</li>
                  <li>✓ Simple and reliable</li>
                </ul>
              </div>
              <details>
                <summary>What is MJPEG?</summary>
                <p>Motion JPEG (MJPEG) is a video format where each frame is compressed as a JPEG image. It's commonly used by IP cameras because:</p>
                <ul>
                  <li>Simple to implement</li>
                  <li>Works natively in browsers</li>
                  <li>No complex codecs required</li>
                  <li>Frame-by-frame compression</li>
                  <li>Easy to decode and display</li>
                </ul>
              </details>
              <details>
                <summary>Troubleshooting</summary>
                <ul>
                  <li><strong>Test direct access:</strong> Open this URL in a new browser tab:
                    <br/><code>http://admin:password@192.168.1.163:8081/video</code>
                    <br/>(replace with your credentials)
                  </li>
                  <li><strong>Network check:</strong> Ensure camera is accessible: <code>ping 192.168.1.163</code></li>
                  <li><strong>Credentials:</strong> Verify username and password are correct</li>
                  <li><strong>Browser:</strong> Some browsers block auth in URLs - try Firefox or Chrome</li>
                  <li><strong>CORS:</strong> Check browser console for CORS errors</li>
                </ul>
              </details>
            </div>
          </div>
        </div>
      ) : (
        <>
          <img
            ref={imgRef}
            className="mjpeg-stream"
            src={authenticatedUrl}
            alt="Camera Stream"
          />
          <div className="video-controls" hidden={isFullscreen}>
            <button onClick={reconfigure} className="control-button reconfigure-button" hidden={isFullscreen}>
              ⚙️ Settings
            </button>
            <button onClick={onToggleFullscreen} className="control-button fullscreen-button" hidden={isFullscreen}>
              {isFullscreen ? '⛶ Exit Fullscreen' : '⛶ Fullscreen'}
            </button>
          </div>
          
          {error && (
            <div className="error-overlay">
              <div className="error-message">
                <h3>⚠ Stream Error</h3>
                <p style={{ whiteSpace: 'pre-line' }}>{error}</p>
                <div className="error-actions">
                  <button onClick={reconfigure} className="retry-button">
                    Reconfigure
                  </button>
                  <a 
                    href={authenticatedUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="test-link-button"
                  >
                    Test in New Tab
                  </a>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default VideoStream;

