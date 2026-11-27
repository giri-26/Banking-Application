/**
 * End-to-End Integration Tests (requires running MongoDB Atlas + Express server)
 * Run with: API_URL=http://localhost:5000/api npm run test:integration
 */
const test = require('node:test');
const assert = require('node:assert/strict');

const API_URL = process.env.API_URL || 'http://localhost:5000/api';
const CUSTOMER_EMAIL = process.env.TEST_CUSTOMER_EMAIL;
const CUSTOMER_PASSWORD = process.env.TEST_CUSTOMER_PASSWORD;
const RECEIVER_ACCOUNT = process.env.TEST_RECEIVER_ACCOUNT_NUMBER;
const ADMIN_EMAIL = process.env.TEST_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD;

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

test('Integration suite: Auth, Balance Ownership, Fund Transfer, & Network Monitor', async (t) => {
  if (!CUSTOMER_EMAIL || !CUSTOMER_PASSWORD || !RECEIVER_ACCOUNT || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    t.skip('Set TEST_CUSTOMER_EMAIL, TEST_CUSTOMER_PASSWORD, TEST_RECEIVER_ACCOUNT_NUMBER, TEST_ADMIN_EMAIL, and TEST_ADMIN_PASSWORD to use dedicated integration records.');
    return;
  }
  // Verify server is reachable
  let health;
  try {
    health = await request('/health');
  } catch {
    t.skip('Backend server is not running on ' + API_URL);
    return;
  }
  assert.equal(health.status, 200);

  // 1. Unauthorized API access
  const unauth = await request('/accounts/balance');
  assert.equal(unauth.status, 401);

  // 2. Invalid login
  const badLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: CUSTOMER_EMAIL, password: 'Invalid-password-for-test' }),
  });
  assert.equal(badLogin.status, 401);

  // 3. Valid login for an explicitly configured customer
  const loginRes = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: CUSTOMER_EMAIL, password: CUSTOMER_PASSWORD }),
  });
  assert.equal(loginRes.status, 200);
  const token = loginRes.data.token;
  assert.ok(token);

  // 4. View own balance & attempt cross-account access
  const ownBal = await request('/accounts/balance', {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(ownBal.status, 200);
  const initialBalance = ownBal.data.account.balance;

  const crossBal = await request(`/accounts/balance?accountNumber=${encodeURIComponent(RECEIVER_ACCOUNT)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(crossBal.status, 403);

  // 5. Reject zero/negative amount & same-account transfer
  const negTransfer = await request('/transfers', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      receiverAccountNumber: RECEIVER_ACCOUNT,
      amount: -50,
      description: 'Negative test',
    }),
  });
  assert.equal(negTransfer.status, 400);

  const selfTransfer = await request('/transfers', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      receiverAccountNumber: ownBal.data.account.accountNumber,
      amount: 100,
      description: 'Self test',
    }),
  });
  assert.equal(selfTransfer.status, 400);

  // 6. Valid transfer + duplicate idempotency protection
  const idemKey = `test-idem-${Date.now()}`;
  const okTransfer = await request('/transfers', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      receiverAccountNumber: RECEIVER_ACCOUNT,
      amount: 100,
      description: 'Integration Test Transfer',
      idempotencyKey: idemKey,
    }),
  });
  assert.equal(okTransfer.status, 201);
  assert.equal(okTransfer.data.dfa.currentState, 'COMPLETED');
  assert.equal(okTransfer.data.newBalance, initialBalance - 100);

  const dupTransfer = await request('/transfers', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      receiverAccountNumber: RECEIVER_ACCOUNT,
      amount: 100,
      description: 'Duplicate Test',
      idempotencyKey: idemKey,
    }),
  });
  assert.equal(dupTransfer.status, 409);

  // 7. Network Monitor is restricted to administrators.
  const netRes = await request('/network/logs', {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(netRes.status, 403);
  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  assert.equal(adminLogin.status, 200);
  const adminNetRes = await request('/network/logs', {
    headers: { Authorization: `Bearer ${adminLogin.data.token}` },
  });
  assert.equal(adminNetRes.status, 200);
  assert.ok(Array.isArray(adminNetRes.data.logs));
});
