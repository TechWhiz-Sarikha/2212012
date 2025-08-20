export const getShortenedUrls = () => {
  try {
    return JSON.parse(localStorage.getItem('shortenedUrls') || '[]');
  } catch {
    return [];
  }
};

export const saveShortenedUrls = (urls) => {
  localStorage.setItem('shortenedUrls', JSON.stringify(urls));
};

export const getActiveLogs = () => {
  try {
    return JSON.parse(localStorage.getItem('logs') || '[]');
  } catch {
    return [];
  }
};

export const cleanupExpiredUrls = () => {
  const urls = getShortenedUrls();
  const now = new Date().getTime();
  const activeUrls = urls.filter(url => new Date(url.expiryTime).getTime() > now);
  saveShortenedUrls(activeUrls);
  return activeUrls;
};
