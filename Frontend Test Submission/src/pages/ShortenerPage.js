import React, { useState } from 'react';
import { Container, Typography, Button, Box } from '@mui/material';
import UrlForm from '../components/UrlForm';
import UrlResults from '../components/UrlResults';
import logEvent from '../utils/logEvent';

const ShortenerPage = ({ onNavigateToStats }) => {
  const [results, setResults] = useState([]);

  const handleUrlsShortened = (newResults) => {
    setResults(newResults);
    logEvent('URL_SHORTENING_DISPLAYED', { count: newResults.length });
  };

  return (
    <Container maxWidth="md">
      <Box py={4}>
        <Typography variant="h3" component="h1" gutterBottom align="center">
          URL Shortener
        </Typography>
        
        <Typography variant="h6" align="center" color="textSecondary" gutterBottom>
          Enter up to 5 URLs to shorten
        </Typography>

        <UrlForm onUrlsShortened={handleUrlsShortened} />
        
        <UrlResults results={results} />
        
        <Box mt={4} textAlign="center">
          <Button 
            variant="outlined" 
            color="primary"
            onClick={onNavigateToStats}
            size="large"
          >
            View Statistics
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default ShortenerPage;
