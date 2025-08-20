import React, { useState } from 'react';
import { TextField, Button, Grid, Card, CardContent, Alert, Box } from '@mui/material';
import { isValidUrl, isValidShortcode, generateShortcode } from '../utils/validators';
import { getShortenedUrls, saveShortenedUrls } from '../utils/storage';
import logEvent from '../utils/logEvent';

const UrlForm = ({ onUrlsShortened }) => {
  const [urls, setUrls] = useState(['', '', '', '', '']);
  const [customCodes, setCustomCodes] = useState(['', '', '', '', '']);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleUrlChange = (index, value) => {
    const newUrls = [...urls];
    newUrls[index] = value;
    setUrls(newUrls);
  };

  const handleCustomCodeChange = (index, value) => {
    const newCodes = [...customCodes];
    newCodes[index] = value;
    setCustomCodes(newCodes);
  };

  const validateInputs = () => {
    const newErrors = [];
    
    urls.forEach((url, index) => {
      if (url.trim() && !isValidUrl(url)) {
        newErrors.push(`URL ${index + 1} is invalid`);
      }
    });

    customCodes.forEach((code, index) => {
      if (code.trim() && !isValidShortcode(code)) {
        newErrors.push(`Custom code ${index + 1} must be 3-15 alphanumeric characters`);
      }
    });

    // Check for duplicate custom codes
    const existingUrls = getShortenedUrls();
    customCodes.forEach((code, index) => {
      if (code.trim() && existingUrls.some(url => url.shortcode === code)) {
        newErrors.push(`Custom code ${index + 1} already exists`);
      }
    });

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validUrls = urls.filter(url => url.trim());
    if (validUrls.length === 0) {
      setErrors(['Please enter at least one URL']);
      return;
    }

    if (!validateInputs()) return;

    setLoading(true);
    logEvent('URL_SHORTENING_STARTED', { urls: validUrls });

    const existingUrls = getShortenedUrls();
    const newUrls = [];

    validUrls.forEach((url, index) => {
      const customCode = customCodes[index]?.trim();
      let shortcode = customCode || generateShortcode();
      
      while (existingUrls.some(u => u.shortcode === shortcode) || newUrls.some(u => u.shortcode === shortcode)) {
        shortcode = generateShortcode();
      }

      const expiryTime = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
      const newUrl = {
        id: Date.now() + index,
        originalUrl: url,
        shortcode,
        shortUrl: `${window.location.origin}/${shortcode}`,
        createdAt: new Date().toISOString(),
        expiryTime: expiryTime.toISOString(),
        clicks: []
      };

      newUrls.push(newUrl);
    });

    const allUrls = [...existingUrls, ...newUrls];
    saveShortenedUrls(allUrls);
    
    logEvent('URL_SHORTENING_COMPLETED', { shortenedUrls: newUrls });
    setLoading(false);
    
    onUrlsShortened(newUrls);
    setUrls(['', '', '', '', '']);
    setCustomCodes(['', '', '', '', '']);
  };

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {[0, 1, 2, 3, 4].map((index) => (
              <Grid item xs={12} key={index}>
                <Box display="flex" gap={2}>
                  <TextField
                    fullWidth
                    label={`URL ${index + 1}`}
                    value={urls[index]}
                    onChange={(e) => handleUrlChange(index, e.target.value)}
                    placeholder="https://example.com"
                    variant="outlined"
                    size="small"
                  />
                  <TextField
                    label="Custom Code (optional)"
                    value={customCodes[index]}
                    onChange={(e) => handleCustomCodeChange(index, e.target.value)}
                    placeholder="mycode"
                    variant="outlined"
                    size="small"
                    style={{ minWidth: '150px' }}
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
          
          {errors.length > 0 && (
            <Box mt={2}>
              {errors.map((error, index) => (
                <Alert severity="error" key={index}>{error}</Alert>
              ))}
            </Box>
          )}
          
          <Box mt={3}>
            <Button 
              type="submit" 
              variant="contained" 
              color="primary"
              disabled={loading}
              fullWidth
            >
              {loading ? 'Shortening...' : 'Shorten URLs'}
            </Button>
          </Box>
        </form>
      </CardContent>
    </Card>
  );
};

export default UrlForm;
