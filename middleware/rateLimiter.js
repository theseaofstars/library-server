const rateLimiter = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000,
    maxRequests = 100,
    message = 'Too many requests, please try again later'
  } = options;

  const requests = new Map();

  setInterval(() => {
    const now = Date.now();
    for (const [key, data] of requests.entries()) {
      if (now - data.windowStart > windowMs) {
        requests.delete(key);
      }
    }
  }, windowMs);

  return (req, res, next) => {
    const key = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    
    let requestData = requests.get(key);

    if (!requestData) {
      requestData = {
        windowStart: now,
        count: 0
      };
      requests.set(key, requestData);
    }

    if (now - requestData.windowStart > windowMs) {
      requestData.windowStart = now;
      requestData.count = 0;
    }

    requestData.count++;

    if (requestData.count > maxRequests) {
      const retryAfter = Math.ceil((requestData.windowStart + windowMs - now) / 1000);
      res.set('Retry-After', retryAfter);
      return res.status(429).json({ 
        message,
        retryAfter,
        remainingTime: `${retryAfter} seconds`
      });
    }

    res.set({
      'X-RateLimit-Limit': maxRequests,
      'X-RateLimit-Remaining': Math.max(0, maxRequests - requestData.count),
      'X-RateLimit-Reset': Math.ceil((requestData.windowStart + windowMs) / 1000)
    });

    next();
  };
};

const strictRateLimiter = rateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 10,
  message: 'Too many authentication attempts, please try again after a minute'
});

module.exports = { rateLimiter, strictRateLimiter };
