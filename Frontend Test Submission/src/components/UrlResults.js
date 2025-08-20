import React from 'react';
import { Card, CardContent, Typography, Button, Grid, Box, Chip } from '@mui/material';
import { ContentCopy, OpenInNew } from '@mui/icons-material';
import logEvent from '../utils/logEvent';

const UrlResults = ({ results }) => {
  const handleCopyToClipboard = async (shortUrl, shortcode) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      logEvent('URL_COPIED', { shortUrl, shortcode });
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleOpenUrl = (shortUrl, shortcode) => {
    logEvent('URL_OPENED', { shortUrl, shortcode });
    window.open(shortUrl, '_blank');
  };

  if (!results || results.length === 0) {
    return null;
  }

  return (
    <Box mt={3}>
      <Typography variant="h6" gutterBottom>
        Shortened URLs
      </Typography>
      
      <Grid container spacing={2}>
        {results.map((result) => (
          <Grid item xs={12} md={6} key={result.id}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  Original URL:
                </Typography>
                <Typography variant="body2" noWrap>
                  {result.originalUrl}
                </Typography>
                
                <Box mt={2}>
                  <Typography variant="body2" color="textSecondary">
                    Short URL:
                  </Typography>
                  <Typography variant="h6" color="primary">
                    {result.shortUrl}
                  </Typography>
                </Box>

                <Box mt={2} display="flex" gap={1} flexWrap="wrap">
                  <Chip 
                    label={`Code: ${result.shortcode}`} 
                    size="small" 
                    variant="outlined"
                  />
                  <Chip 
                    label={`Expires: ${new Date(result.expiryTime).toLocaleString()}`} 
                    size="small" 
                    color="secondary"
                    variant="outlined"
                  />
                </Box>

                <Box mt={2} display="flex" gap={1}>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<ContentCopy />}
                    onClick={() => handleCopyToClipboard(result.shortUrl, result.shortcode)}
                  >
                    Copy
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<OpenInNew />}
                    onClick={() => handleOpenUrl(result.shortUrl, result.shortcode)}
                  >
                    Open
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default UrlResults;
