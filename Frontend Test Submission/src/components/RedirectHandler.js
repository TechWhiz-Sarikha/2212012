import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CircularProgress, Typography, Button, Box, Alert } from '@mui/material';
import { getShortenedUrls, saveShortenedUrls } from '../utils/storage';
import logEvent from '../utils/logEvent';

const RedirectHandler = () => {
  const { shortcode } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [urlData, setUrlData] = useState(null);

  useEffect(() => {
    const handleRedirect = async () => {
      try {
        const urls = getShortenedUrls();
        const url = urls.find(u => u.shortcode === shortcode);

        if (!url) {
          setError('Short URL not found');
          setLoading(false);
          logEvent('REDIRECT_FAILED', { shortcode, reason: 'not_found' });
          return;
        }

        const now = new Date().getTime();
        const expiryTime = new Date(url.expiryTime).getTime();

        if (now > expiryTime) {
          setError('This short URL has expired');
          setLoading(false);
          logEvent('REDIRECT_FAILED', { shortcode, reason: 'expired' });
          return;
        }

        // Record click
        const clickData = {
          timestamp: new Date().toISOString(),
          source: document.referrer || 'direct',
          location: 'Unknown' // In real app, would use IP geolocation
        };

        url.clicks.push(clickData);
        saveShortenedUrls(urls);

        logEvent('REDIRECT_SUCCESS', { 
          shortcode, 
          originalUrl: url.originalUrl,
          clickData 
        });

        // Redirect to original URL
        window.location.href = url.originalUrl;
      } catch (error) {
        setError('An error occurred while processing your request');
        setLoading(false);
        logEvent('REDIRECT_ERROR', { shortcode, error: error.message });
      }
    };

    handleRedirect();
  }, [shortcode]);

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="60vh">
        <CircularProgress />
        <Typography variant="h6" style={{ marginTop: 20 }}>
          Redirecting...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="60vh">
        <Alert severity="error" style={{ marginBottom: 20 }}>
          {error}
        </Alert>
        <Button 
          variant="contained" 
          color="primary"
          onClick={() => navigate('/')}
        >
          Go to Home
        </Button>
      </Box>
    );
  }

  return null;
};

export default RedirectHandler;
