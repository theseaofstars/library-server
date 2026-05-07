const performanceMonitor = (req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const logData = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      timestamp: new Date().toISOString()
    };

    if (duration > 1000) {
      console.warn('⚠️  Slow request:', logData);
    } else {
      console.log('✓', logData.method, logData.url, logData.status, logData.duration);
    }

    if (process.env.NODE_ENV === 'development') {
      console.log('Request headers:', req.headers);
    }
  });

  next();
};

module.exports = performanceMonitor;
