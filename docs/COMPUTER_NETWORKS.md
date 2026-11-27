# Computer Networks Implementation

## 1. 3-Tier Client–Server Architecture
1. **Client Tier (React + Vite + Axios):** Runs in the browser, initiates TCP connections to the backend API, serializes JSON payloads, and attaches JWT tokens in `Authorization: Bearer <token>` headers.
2. **Application Server Tier (Node.js + Express):** Listens on TCP port `5000`, parses JSON requests, enforces CORS and Helmet security headers, applies rate limiting, validates JWTs, executes DFA + business logic, and returns structured JSON responses.
3. **Database Server Tier (MongoDB Atlas):** The Express backend connects securely to the hosted MongoDB deployment using the MongoDB driver over TLS. The Atlas connection string stays on the server and is never exposed to the browser.

## 2. HTTP Request–Response Lifecycle & Status Codes
- `200 OK` — Successful balance enquiry, login, transaction retrieval, or DFA simulation.
- `201 Created` — Successful customer registration or completed fund transfer.
- `400 Bad Request` — Validation error, insufficient balance, or rejected DFA transition.
- `401 Unauthorized` — Missing, invalid, or expired JWT token.
- `403 Forbidden` — Role-based access violation or cross-account access attempt.
- `404 Not Found` — Unknown route or missing transaction/account ID.
- `409 Conflict` — Duplicate email registration or duplicate idempotency key submission.
- `500 Internal Server Error` — Unhandled server/database failure.

## 3. HTTP (Local Development) vs. HTTPS/TLS (Production)
- **Local Development:** Uses `HTTP/1.1` on `http://localhost:5000` and `http://localhost:5173` for ease of debugging and academic demonstration.
- **Production Deployment:** Must terminate **HTTPS with TLS 1.2/1.3** (e.g., via Nginx/Caddy reverse proxy or cloud load balancer) to encrypt JWT Bearer tokens, credentials, and financial payloads in transit against eavesdropping and MITM attacks.

## 4. Network Communication Monitor
`backend/middleware/networkMonitorMiddleware.js` and `frontend/src/pages/NetworkMonitorPage.jsx` capture live API method, endpoint, request/response timestamps, status code, and latency in milliseconds while stripping all passwords, tokens, and balances.
