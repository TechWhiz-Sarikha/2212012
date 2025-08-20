import React, { useState } from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableRow, 
  TableContainer,
  Paper,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Box,
  IconButton
} from '@mui/material';
import { ExpandMore, ContentCopy } from '@mui/icons-material';
import logEvent from '../utils/logEvent';

const StatsTable = ({ urls }) => {
  const [expanded, setExpanded] = useState(false);

  const handleCopyUrl = (shortUrl) => {
    navigator.clipboard.writeText(shortUrl);
    logEvent('STATS_URL_COPIED', { shortUrl });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getClickCount = (url) => {
    return url.clicks ? url.clicks.length : 0;
  };

  const getMostRecentClick = (url) => {
    if (!url.clicks || url.clicks.length === 0) return null;
    return url.clicks[url.clicks.length - 1];
  };

  if (!urls || urls.length === 0) {
    return (
      <Box textAlign="center" py={4}>
        <Typography variant="h6" color="textSecondary">
          No shortened URLs found
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Original URL</TableCell>
            <TableCell>Short Code</TableCell>
            <TableCell>Clicks</TableCell>
            <TableCell>Created</TableCell>
            <TableCell>Expires</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {urls.map((url) => {
            const clickCount = getClickCount(url);
            const recentClick = getMostRecentClick(url);
            
            return (
              <React.Fragment key={url.id}>
                <TableRow>
                  <TableCell>
                    <Typography variant="body2" noWrap maxWidth={200}>
                      {url.originalUrl}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={url.shortcode} size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={clickCount} 
                      size="small" 
                      color={clickCount > 0 ? "primary" : "default"}
                    />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {formatDate(url.createdAt)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="error">
                      {formatDate(url.expiryTime)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <IconButton 
                      size="small" 
                      onClick={() => handleCopyUrl(url.shortUrl)}
                    >
                      <ContentCopy fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
                
                {clickCount > 0 && (
                  <TableRow>
                    <TableCell colSpan={6} style={{ padding: 0 }}>
                      <Accordion 
                        expanded={expanded === url.id} 
                        onChange={() => setExpanded(expanded === url.id ? false : url.id)}
                      >
                        <AccordionSummary expandIcon={<ExpandMore />}>
                          <Typography variant="body2">
                            Click Details ({clickCount} total)
                          </Typography>
                        </AccordionSummary>
                        <AccordionDetails>
                          <TableContainer>
                            <Table size="small">
                              <TableHead>
                                <TableRow>
                                  <TableCell>Timestamp</TableCell>
                                  <TableCell>Source</TableCell>
                                  <TableCell>Location</TableCell>
                                </TableRow>
                              </TableHead>
                              <TableBody>
                                {url.clicks.map((click, clickIndex) => (
                                  <TableRow key={clickIndex}>
                                    <TableCell>{formatDate(click.timestamp)}</TableCell>
                                    <TableCell>
                                      <Chip label={click.source || 'direct'} size="small" />
                                    </TableCell>
                                    <TableCell>{click.location || 'Unknown'}</TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </AccordionDetails>
                      </Accordion>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default StatsTable;
