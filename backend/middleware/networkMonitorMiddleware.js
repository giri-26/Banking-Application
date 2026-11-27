const MAX_NETWORK_LOGS = 250;
const networkLogs = [];
let logSequence = 1;

/**
 * Network Communication Monitor Middleware
 * Records sanitized HTTP request/response metadata for Computer Networks demonstration.
 * Never stores passwords, JWT tokens, authorization headers, or sensitive financial payloads.
 */
function networkMonitorMiddleware(req, res, next) {
  if (req.originalUrl.startsWith('/api/network')) {
    return next();
  }

  const startHr = process.hrtime.bigint();
  const requestTimestamp = new Date().toISOString();

  res.on('finish', () => {
    const endHr = process.hrtime.bigint();
    const durationMs = Number(endHr - startHr) / 1e6;
    const responseTimestamp = new Date().toISOString();
    const statusCode = res.statusCode;

    const entry = {
      id: logSequence++,
      method: req.method,
      endpoint: req.originalUrl.split('?')[0],
      protocol: req.secure ? 'HTTPS/TLS' : 'HTTP/1.1',
      statusCode,
      success: statusCode >= 200 && statusCode < 400,
      requestTimestamp,
      responseTimestamp,
      durationMs: Math.round(durationMs * 100) / 100,
      hasAuthHeader: Boolean(req.headers['authorization']),
    };

    networkLogs.unshift(entry);
    if (networkLogs.length > MAX_NETWORK_LOGS) {
      networkLogs.pop();
    }
  });

  return next();
}

function getNetworkLogs() {
  return [...networkLogs];
}

function clearNetworkLogs() {
  networkLogs.length = 0;
}

module.exports = {
  networkMonitorMiddleware,
  getNetworkLogs,
  clearNetworkLogs,
};
