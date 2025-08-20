import React, { useEffect, useState } from 'react';
import { Container, Typography, Button, Box, Paper } from '@mui/material';
import StatsTable from '../components/StatsTable';
import { getShortenedUrls, cleanupExpiredUrls } from '../utils/storage';
import logEvent from '../utils/logEvent';

const StatsPage = ({ onNavigateToShortener }) => {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUrls = () => {
      setLoading(true);
      
      // Clean up expired URLs
      const activeUrls = cleanupExpiredUrls();
      setUrls(activeUrls);
      
      logEvent('STATS_PAGE_LOADED', { urlCount: activeUrls.length });
      setLoading(false);
    };

    loadUrls();
  }, []);

  const handleRefresh = () => {
    const activeUrls = cleanupExpiredUrls();
    setUrls(activeUrls);
    logEvent('STATS_REFRESHED', { urlCount: activeUrls.length });
  };

  const totalClicks = urls.reduce((sum, url) => sum + (url.clicks ? url.clicks.length : 0), 0);

  return (
    <Container maxWidth="lg">
      <Box py={4}>
        <Typography variant="h3" component="h1" gutterBottom align="center">
          URL Statistics
        </Typography>

        <Box mb={3}>
          <Paper elevation={1} style={{ padding: 20 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap">
              <Box>
                <Typography variant="h6">
                  Total URLs: {urls.length}
                </Typography>
                <Typography variant="h6" color="primary">
                  Total Clicks: {totalClicks}
                </Typography>
              </Box>
              <Box>
                <Button 
                  variant="outlined" 
                  color="primary"
                  onClick={handleRefresh}
                  style={{ marginRight: 10 }}
                >
                  Refresh
                </Button>
                <Button 
                  variant="contained" 
                  color="primary"
                  onClick={onNavigateToShortener}
                >
                  Create New URLs
                </Button>
              </Box>
            </Box>
          </Paper>
        </Box>

        {loading ? (
          <Box textAlign="center" py={4}>
            <Typography>Loading statistics...</Typography>
          </Box>
        ) : urls.length > 0 ? (
          <StatsTable urls={urls} />
        ) : (
          <Box textAlign="center" py={4}>
            <Typography variant="h6" color="textSecondary">
              No URLs found. Create your first shortened URL!
            </Typography>
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default StatsPage;
