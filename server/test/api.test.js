import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { memoryRepository } from './memoryRepository.js';

const valid = { title: 'Data model', subject: 'Database Systems', dueDate: '2028-02-29', priority: 'High', notes: 'Read chapter 4' };
const setup = () => request(createApp(memoryRepository()));

test('health and empty assignments', async () => {
  const api = setup();
  assert.deepEqual((await api.get('/api/health').expect(200)).body, { status: 'ok' });
  assert.deepEqual((await api.get('/api/assignments').expect(200)).body, []);
});

test('create, retrieve, list and preserve defaults', async () => {
  const api = setup();
  const response = await api.post('/api/assignments').send({ ...valid, title: '  Data model  ' }).expect(201);
  assert.equal(response.body.title, 'Data model');
  assert.equal(response.body.status, 'Pending');
  const id = response.body._id;
  assert.equal((await api.get('/api/assignments/' + id).expect(200)).body.subject, valid.subject);
  assert.equal((await api.get('/api/assignments').expect(200)).body.length, 1);
});

test('edit title, complete and reopen, delete', async () => {
  const api = setup();
  const { body: task } = await api.post('/api/assignments').send(valid).expect(201);
  const url = '/api/assignments/' + task._id;
  const edited = (await api.patch(url).send({ title: 'Data modeling' }).expect(200)).body;
  assert.equal(edited.title, 'Data modeling');
  assert.equal(edited.subject, valid.subject);
  assert.equal((await api.patch(url).send({ status: 'Completed' }).expect(200)).body.status, 'Completed');
  assert.equal((await api.patch(url).send({ status: 'Pending' }).expect(200)).body.status, 'Pending');
  await api.delete(url).expect(204);
  await api.get(url).expect(404);
  assert.deepEqual((await api.get('/api/assignments').expect(200)).body, []);
});

test('reject missing, blank, invalid priority or impossible calendar date', async () => {
  const api = setup();
  const response = await api.post('/api/assignments').send({ title:' ', dueDate:'2027-02-29', priority:'Urgent' }).expect(400);
  for (const field of ['title','subject','dueDate','priority']) assert.ok(response.body.fields[field]);
  assert.equal((await api.post('/api/assignments').send({ ...valid, title: 'x'.repeat(101) }).expect(400)).body.fields.title, 'Enter 2–100 characters.');
  assert.deepEqual((await api.get('/api/assignments').expect(200)).body, []);
});

test('reject unknown fields, invalid types and empty patch', async () => {
  const api = setup();
  await api.post('/api/assignments').send({ ...valid, subject: {} }).expect(400);
  await api.post('/api/assignments').send({ ...valid, extra: true }).expect(400);
  await api.post('/api/assignments').set('Content-Type','application/json').send(JSON.stringify(valid).slice(0,-1) + ',"__proto__":{}}').expect(400);
  const { body: task } = await api.post('/api/assignments').send(valid).expect(201);
  await api.patch('/api/assignments/' + task._id).send({}).expect(400);
  await api.patch('/api/assignments/' + task._id).send({ status: 'In Progress' }).expect(400);
  assert.equal((await api.get('/api/assignments/' + task._id).expect(200)).body.status, 'Pending');
});

test('invalid IDs return 400; missing IDs return 404', async () => {
  const api = setup();
  for (const method of ['get', 'patch', 'delete']) {
    await api[method]('/api/assignments/not-valid').expect(400);
    const req = api[method]('/api/assignments/aaaaaaaaaaaaaaaaaaaaaaaa');
    if (method === 'patch') req.send({ title:'Valid edit' });
    await req.expect(404);
  }
});

test('invalid JSON and nonexistent API route return JSON errors', async () => {
  const api = setup();
  assert.match((await api.post('/api/assignments').set('Content-Type','application/json').send('{bad').expect(400)).body.message, /invalid JSON/);
  await api.get('/api/unknown').expect(404);
});

test('database error returns safe 503 response', async () => {
  const repository = memoryRepository();
  repository.list = async () => { throw Object.assign(new Error('secret database address'), { name: 'MongoNetworkError' }); };
  const response = await request(createApp(repository)).get('/api/assignments').expect(503);
  assert.equal(response.body.message, 'Database unavailable. Please try again.');
});

/* NEW TEST: reject notes longer than 500 characters */
test('reject assignments with notes longer than 500 characters', async () => {
  const api = setup();
  const longNotes = 'x'.repeat(501);
  const response = await api.post('/api/assignments').send({
    title: 'Long notes test',
    subject: 'Test Subject',
    dueDate: '2028-12-31',
    priority: 'High',
    notes: longNotes
  }).expect(400);
  
  assert.ok(response.body.fields.notes);
  assert.match(response.body.message, /Please check the highlighted fields/);
});

/* NEW TEST: accept valid past due dates */
test('accept valid past due dates', async () => {
  const api = setup();
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 1);
  const pastDateStr = pastDate.toISOString().split('T')[0];
  
  const response = await api.post('/api/assignments').send({
    title: 'Valid past due assignment',
    subject: 'Test Subject',
    dueDate: pastDateStr,
    priority: 'High',
    notes: 'Accepted even though date is in the past'
  }).expect(201);
  
  assert.equal(response.body.title, 'Valid past due assignment');
  assert.equal(response.body.dueDate, pastDateStr);
});

/* NEW TEST: MongoNetworkTimeoutError should return 503 without exposing details */
test('MongoNetworkTimeoutError returns 503 without exposing internal details', async () => {
  const repository = memoryRepository();
  repository.list = async () => { 
    const err = new Error('Database connection timeout');
    err.name = 'MongoNetworkTimeoutError';
    throw err;
  };
  const response = await request(createApp(repository)).get('/api/assignments').expect(503);
  
  // Should return generic message without internal error details
  assert.equal(response.body.message, 'Database unavailable. Please try again.');
  // Ensure no sensitive details are exposed in the response body
  assert.strictEqual(response.body.message, 'Database unavailable. Please try again.');
});