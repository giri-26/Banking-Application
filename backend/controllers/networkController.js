const {
  getNetworkLogs,
  clearNetworkLogs,
} = require('../middleware/networkMonitorMiddleware');

function getLogs(req, res) {
  const logs = getNetworkLogs();
  const totalRequests = logs.length;
  const successCount = logs.filter((l) => l.success).length;
  const avgDurationMs =
    totalRequests > 0
      ? Math.round(
          (logs.reduce((acc, l) => acc + l.durationMs, 0) / totalRequests) * 100
        ) / 100
      : 0;

  return res.status(200).json({
    success: true,
    metadata: {
      architecture: '3-Tier Client-Server (React -> Express REST API -> MongoDB Atlas)',
      transportProtocol: 'TCP/IP',
      applicationProtocol: req.secure ? 'HTTPS (TLS 1.3)' : 'HTTP/1.1 (localhost dev)',
      dataFormat: 'application/json',
      authScheme: 'Bearer JWT (Authorization Header)',
      totalLogged: totalRequests,
      successCount,
      failureCount: totalRequests - successCount,
      avgDurationMs,
    },
    logs,
  });
}

function clearLogs(_req, res) {
  clearNetworkLogs();
  return res.status(200).json({
    success: true,
    message: 'Network monitor logs cleared.',
  });
}

module.exports = { getLogs, clearLogs };
