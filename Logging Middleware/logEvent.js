const logEvent = (eventType, details) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    eventType,
    details,
    sessionId: Date.now()
  };
  
  try {
    const existingLogs = JSON.parse(localStorage.getItem('logs') || '[]');
    existingLogs.push(logEntry);
    localStorage.setItem('logs', JSON.stringify(existingLogs));
    console.log(`[${timestamp}] ${eventType}:`, details);
  } catch (error) {
    console.error('Logging failed:', error);
  }
};

export default logEvent;
