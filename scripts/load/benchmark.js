import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<800'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://host.docker.internal:8090';
const EMAIL = __ENV.CMC_EMAIL || 'admin@cmc.local';
const PASSWORD = __ENV.CMC_PASSWORD || 'password';

function login() {
  const res = http.post(`${BASE_URL}/api/v1/auth/login`, JSON.stringify({
    email: EMAIL,
    password: PASSWORD,
  }), {
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  });
  check(res, { 'login ok': (r) => r.status === 200 });
  const token = res.json('data.token');
  return token;
}

export default function () {
  const token = login();
  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
  };

  const endpoints = [
    '/api/v1/users?per_page=10&simple=1',
    '/api/v1/announcements/targeted?per_page=10&simple=1',
    '/api/v1/documents?per_page=10&simple=1',
    '/api/v1/reports/dashboard/global',
  ];

  endpoints.forEach((path) => {
    const res = http.get(`${BASE_URL}${path}`, { headers });
    check(res, { 'request ok': (r) => r.status === 200 });
  });

  sleep(1);
}
