import http from 'k6/http';
import { check, sleep } from 'k6';

const baseUrl = __ENV.BASE_URL || 'http://host.docker.internal:8090';
const email = __ENV.CMC_EMAIL || 'admin@cmc.local';
const password = __ENV.CMC_PASSWORD || 'password';
const stage1Target = Number(__ENV.STAGE1_TARGET || 10);
const stage2Target = Number(__ENV.STAGE2_TARGET || 20);
const stageDuration = __ENV.STAGE_DURATION || '30s';

export const options = {
  scenarios: {
    api_mix: {
      executor: 'ramping-vus',
      startVUs: 5,
      stages: [
        { duration: stageDuration, target: stage1Target },
        { duration: stageDuration, target: stage2Target },
        { duration: stageDuration, target: 0 },
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    checks: ['rate>0.99'],
    http_req_failed: ['rate<0.02'],
    http_req_duration: ['p(95)<2000', 'p(99)<3500'],
  },
};

export function setup() {
  const res = http.post(
    `${baseUrl}/api/v1/auth/login`,
    JSON.stringify({ email: email, password: password }),
    {
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      timeout: '15s',
    },
  );

  check(res, {
    'setup login 200': (r) => r.status === 200,
  });

  if (res.status !== 200) {
    throw new Error(`Unable to login for load test, status=${res.status}`);
  }

  const body = JSON.parse(res.body);
  if (!body || !body.data || !body.data.token) {
    throw new Error('No token in login response');
  }

  return { token: body.data.token };
}

function headers(token) {
  return {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    timeout: '15s',
  };
}

export default function (data) {
  const token = data.token;

  const me = http.get(`${baseUrl}/api/v1/auth/me`, headers(token));
  check(me, { 'auth/me 200': (r) => r.status === 200 });

  const users = http.get(
    `${baseUrl}/api/v1/users?per_page=25&sort_by=created_at&sort_dir=desc`,
    headers(token),
  );
  check(users, { 'users 200': (r) => r.status === 200 });

  const tickets = http.get(
    `${baseUrl}/api/v1/tickets?per_page=25&sort_by=created_at&sort_dir=desc`,
    headers(token),
  );
  check(tickets, { 'tickets 200': (r) => r.status === 200 });

  sleep(0.3);
}

export function teardown(data) {
  const token = data.token;
  http.post(`${baseUrl}/api/v1/auth/logout`, null, headers(token));
}
