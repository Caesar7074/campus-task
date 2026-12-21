import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import Assignment from '../src/models/Assignment.js';

// Requires a reachable local/Atlas MongoDB. Uses a dedicated temporary database.
const uri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017';
test('MongoDB integration: create, persist across app instances, update and delete', async () => {
  const dbName = 'campus_task_test_' + Date.now();
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  try {
    const first = request(createApp());
    const { body } = await first.post('/api/assignments').send({
      title:'Cloud assignment',subject:'Cloud computing',dueDate:'2028-01-15',priority:'High'
    }).expect(201);
    assert.equal((await Assignment.findById(body._id)).title, 'Cloud assignment');
    const second = request(createApp());
    assert.equal((await second.get('/api/assignments/' + body._id).expect(200)).body.title, 'Cloud assignment');
    await second.patch('/api/assignments/' + body._id).send({status:'Completed'}).expect(200);
    assert.equal((await Assignment.findById(body._id)).status,'Completed');
    await second.delete('/api/assignments/' + body._id).expect(204);
    assert.equal(await Assignment.countDocuments(), 0);
  } finally {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
