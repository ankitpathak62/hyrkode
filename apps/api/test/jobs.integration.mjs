// Local integration check. Run from the workspace root with the development API running.
import { PrismaClient } from '@prisma/client';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

assert.equal(process.env.NODE_ENV, 'development');
assert.equal(process.env.ADMIN_AUTH_ENABLED, 'false');
assert.ok(['localhost', '127.0.0.1'].includes(new URL(process.env.DATABASE_URL).hostname));
const base = 'http://127.0.0.1:' + (process.env.API_PORT ?? '4000') + '/api/v1';
const prisma = new PrismaClient();
const suffix = randomUUID().replaceAll('-', '');
const username = 'jobtest_' + suffix;
const email = username + '@example.invalid';
const title = 'Local integration test ' + suffix;
let id;
const indeedUrl = 'https://in.indeed.com/viewjob?jk=' + suffix.slice(0, 16);
let cookie = '';

async function send(endpoint, method = 'GET', body, expected = 200) {
  const response = await fetch(base + endpoint, {
    method, headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: body ? JSON.stringify(body) : undefined,
  });
  assert.equal(response.status, expected, method + ' ' + endpoint + ' returned ' + response.status);
  if (endpoint === '/auth/register') {
    cookie = response.headers.getSetCookie().map(s => s.split(';')[0]).join('; ');
  }
  return (await response.json()).data;
}

try {
  await send('/jobs/me', 'GET', undefined, 401);
  const company = (await send('/admin/jobs/companies'))[0];
  const input = {
    companyId: company.id, title, location: 'Remote', type: 'Internship', mode: 'Remote',
    status: 'PENDING', minYears: 0, maxYears: 1, minLpa: null, maxLpa: null,
    skills: ['TypeScript'], description: 'Temporary validation listing.', responsibilities: [],
  };
  await send('/admin/jobs', 'POST', { ...input, minYears: 2 }, 400);
  id = (await send('/admin/jobs', 'POST', input, 201)).id;
  const path = '/jobs/' + id;
  await send(path, 'GET', undefined, 404);
  await send('/admin' + path, 'PUT', { ...input, location: 'Noida' });
  const moderate = status => send('/admin/jobs/status', 'PATCH', { ids: [id], status });
  await moderate('ACTIVE');
  assert.equal((await send(path)).location, 'Noida');
  assert.ok((await send('/jobs')).some(job => job.id === id));
  await send(path + '/apply', 'POST', { consent: true }, 401);
  await send('/auth/register', 'POST', {
    fullName: 'Job Integration', username, email, password: randomUUID(),
  }, 201);
  const external = { ...input, title: title + ' Indeed', status: 'ACTIVE', indeedUrl };
  await send('/admin/jobs/import/indeed', 'POST', [external, { ...external, indeedUrl: 'https://example.com/' }], 400);
  const result = await send('/admin/jobs/import/indeed', 'POST', [external, { ...external, indeedUrl: indeedUrl + '&from=share' }], 201);
  assert.deepEqual(result, { imported: 1, skipped: 1 });
  const imported = (await send('/jobs')).find(job => job.indeedUrl === indeedUrl);
  assert.ok(imported && !imported.sample);
  await send('/jobs/' + imported.id + '/apply', 'POST', { consent: true }, 400);
  await send('/admin/jobs/' + imported.id, 'PUT', { ...external, indeedUrl: null }, 400);
  assert.equal(await prisma.jobApplication.count({ where: { jobId: imported.id } }), 0);
  console.log('Passed direct links, duplicate handling, import validation and internal submission rejection.');
  await send(path + '/save', 'PUT', { saved: true });
  await send(path + '/apply', 'POST', { consent: false }, 400);
  await send(path + '/apply', 'POST', { consent: true }, 201);
  await send(path + '/apply', 'POST', { consent: true }, 409);
  await send(path + '/report', 'POST', { reason: 'Test job review' }, 201);
  assert.deepEqual(await send('/jobs/me'), { saved: [id], applied: [id], reported: [id] });
  const review = await send('/admin' + path + '/review');
  assert.equal(review.applications[0].email, email);
  assert.equal(review.reports[0].reason, 'Test job review');
  await send(path + '/save', 'PUT', { saved: false });
  assert.deepEqual((await send('/jobs/me')).saved, []);
  await moderate('EXPIRED');
  await send(path, 'GET', undefined, 404);
  await send(path + '/apply', 'POST', { consent: true }, 400);
  assert.ok(await prisma.adminAuditLog.count({ where: { entityType: 'job', entityId: id } }) >= 5);
  console.log('Passed job lifecycle, visibility, guest restrictions, application, save, report and audit checks.');
} finally {
  // Remove only the unique local fixtures from this run. Preserve the audit trail.
  await prisma.user.deleteMany({ where: { username, email } });
  await prisma.jobListing.deleteMany({ where: { title: title + ' Indeed', indeedUrl } });
  if (id) await prisma.jobListing.deleteMany({ where: { title, id } });
  await prisma.$disconnect();
}
