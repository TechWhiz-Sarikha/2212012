import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import './App.css';
const logEvent = (type, data) => {
  const log = {
    time: new Date().toISOString(),
    type: type,
    data: data
  };
  
  let logs = [];
  try {
    logs = JSON.parse(localStorage.getItem('app_logs') || '[]');
  } catch(e) {}
  
  logs.push(log);
  localStorage.setItem('app_logs', JSON.stringify(logs));
  console.log('[LOG]', type, data);
};

// URL validation
const isValidURL = (str) => {
  try {
    new URL(str);
    return true;
  } catch {
    return false;
  }
};

// Generate short code
const makeCode = () => {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let code = '';
  for(let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};

// Shortener Page Component
const ShortenerPage = () => {
  const [urls, setUrls] = useState(['']);
  const [customCodes, setCustomCodes] = useState(['']);
  const [expiryTimes, setExpiryTimes] = useState(['30']);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');

  const addUrlField = () => {
    if (urls.length < 5) {
      setUrls([...urls, '']);
      setCustomCodes([...customCodes, '']);
      setExpiryTimes([...expiryTimes, '30']);
    }
  };

  const removeUrlField = (index) => {
    const newUrls = urls.filter((_, i) => i !== index);
    const newCodes = customCodes.filter((_, i) => i !== index);
    const newExpiry = expiryTimes.filter((_, i) => i !== index);
    setUrls(newUrls);
    setCustomCodes(newCodes);
    setExpiryTimes(newExpiry);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    const validUrls = urls.filter(url => url.trim());
    if (validUrls.length === 0) {
      setError('Please enter at least one URL');
      return;
    }

    const newResults = [];
    const existingUrls = JSON.parse(localStorage.getItem('short_urls') || '[]');

    validUrls.forEach((url, index) => {
      if (!isValidURL(url)) {
        setError(`Invalid URL: ${url}`);
        return;
      }

      let code = customCodes[index]?.trim() || makeCode();
      
      // Ensure unique code
      while (existingUrls.some(u => u.code === code)) {
        code = makeCode();
      }

      const expiryMinutes = parseInt(expiryTimes[index]) || 30;
      const expiry = new Date(Date.now() + expiryMinutes * 60 * 1000);
      
      const shortUrl = {
        id: Date.now() + index,
        original: url,
        code: code,
        short: `${window.location.origin}/${code}`,
        created: new Date().toISOString(),
        expires: expiry.toISOString(),
        clicks: []
      };

      newResults.push(shortUrl);
    });

    const allUrls = [...existingUrls, ...newResults];
    localStorage.setItem('short_urls', JSON.stringify(allUrls));
    
    logEvent('URL_SHORTENED', { count: newResults.length });
    setResults(newResults);
    setUrls(['']);
    setCustomCodes(['']);
    setExpiryTimes(['30']);
  };

  return (
    <div className="container">
      <h1>URL Shortener</h1>
      <Link to="/stats" className="nav-link">View Statistics</Link>
      
      <form onSubmit={handleSubmit}>
        {urls.map((url, index) => (
          <div key={index} className="url-input-group">
            <input
              type="url"
              placeholder="Enter URL"
              value={url}
              onChange={(e) => {
                const newUrls = [...urls];
                newUrls[index] = e.target.value;
                setUrls(newUrls);
              }}
              required
            />
            <input
              type="text"
              placeholder="Custom code (optional)"
              value={customCodes[index]}
              onChange={(e) => {
                const newCodes = [...customCodes];
                newCodes[index] = e.target.value;
                setCustomCodes(newCodes);
              }}
              maxLength="15"
            />
            <input
              type="number"
              placeholder="Expiry (minutes)"
              value={expiryTimes[index]}
              onChange={(e) => {
                const newExpiry = [...expiryTimes];
                newExpiry[index] = e.target.value;
                setExpiryTimes(newExpiry);
              }}
              min="1"
              max="1440"
            />
            {urls.length > 1 && (
              <button type="button" onClick={() => removeUrlField(index)}>
                Remove
              </button>
            )}
          </div>
        ))}
        
        <div className="button-group">
          {urls.length < 5 && (
            <button type="button" onClick={addUrlField}>
              Add URL
            </button>
          )}
          <button type="submit">Shorten URLs</button>
        </div>
        
        {error && <div className="error">{error}</div>}
      </form>

      {results.length > 0 && (
        <div className="results">
          <h3>Shortened URLs:</h3>
          {results.map((result) => (
            <div key={result.id} className="result-item">
              <p><strong>Original:</strong> {result.original}</p>
              <p><strong>Short:</strong> <a href={result.short}>{result.short}</a></p>
              <p><strong>Code:</strong> {result.code}</p>
              <p><strong>Expires:</strong> {new Date(result.expires).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Statistics Page Component
const StatsPage = () => {
  const [urls, setUrls] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUrls = () => {
      const allUrls = JSON.parse(localStorage.getItem('short_urls') || '[]');
      const now = new Date().getTime();
      const activeUrls = allUrls.filter(url => new Date(url.expires).getTime() > now);
      
      // Clean up expired URLs
      localStorage.setItem('short_urls', JSON.stringify(activeUrls));
      setUrls(activeUrls);
    };
    
    loadUrls();
  }, []);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    logEvent('URL_COPIED', { url: text });
  };

  return (
    <div className="container">
      <h1>URL Statistics</h1>
      <Link to="/" className="nav-link">Back to Shortener</Link>
      
      <div className="stats-summary">
        <p>Total URLs: {urls.length}</p>
        <p>Total Clicks: {urls.reduce((sum, url) => sum + url.clicks.length, 0)}</p>
      </div>

      {urls.length === 0 ? (
        <p>No URLs found. <Link to="/">Create some URLs</Link></p>
      ) : (
        <div className="stats-list">
          {urls.map((url) => (
            <div key={url.id} className="stat-item">
              <h4>{url.original}</h4>
              <p><strong>Code:</strong> {url.code}</p>
              <p><strong>Short URL:</strong> 
                <a href={url.short}>{url.short}</a>
                <button onClick={() => copyToClipboard(url.short)}>Copy</button>
              </p>
              <p><strong>Clicks:</strong> {url.clicks.length}</p>
              <p><strong>Expires:</strong> {new Date(url.expires).toLocaleString()}</p>
              
              {url.clicks.length > 0 && (
                <div className="click-details">
                  <h5>Click Details:</h5>
                  {url.clicks.map((click, index) => (
                    <div key={index} className="click-item">
                      <p>{new Date(click.time).toLocaleString()} - {click.source || 'Direct'}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Redirect Handler Component
const RedirectHandler = () => {
  const { code } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const handleRedirect = () => {
      const urls = JSON.parse(localStorage.getItem('short_urls') || '[]');
      const url = urls.find(u => u.code === code);

      if (!url) {
        alert('URL not found');
        navigate('/');
        return;
      }

      const now = new Date().getTime();
      if (now > new Date(url.expires).getTime()) {
        alert('URL has expired');
        navigate('/');
        return;
      }

      // Record click
      const clickData = {
        time: new Date().toISOString(),
        source: document.referrer || 'Direct',
        location: 'Unknown'
      };
      
      url.clicks.push(clickData);
      localStorage.setItem('short_urls', JSON.stringify(urls));
      
      logEvent('URL_CLICKED', { code: code, original: url.original });
      
      window.location.href = url.original;
    };

    handleRedirect();
  }, [code, navigate]);

  return <div>Redirecting...</div>;
};

// Main App Component
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ShortenerPage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="/:code" element={<RedirectHandler />} />
      </Routes>
    </Router>
  );
}

export default App;
