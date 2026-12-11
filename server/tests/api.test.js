import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';

let app;
let mongoServer;

// Controllers sign tokens with this secret; tests run without a .env file.
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-at-least-32-characters-long';

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  app = createApp();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});

describe('Auth', () => {
  it('registers a user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@test.com',
      password: 'Password1',
    });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('alice@test.com');
    expect(res.body.token).toBeDefined();
  });

  it('rejects duplicate email', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Bob', email: 'bob@test.com', password: 'Password1' });
    const res = await request(app).post('/api/auth/register').send({ name: 'Bob2', email: 'bob@test.com', password: 'Password1' });
    expect(res.status).toBe(400);
  });

  it('logs in with correct credentials', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Carol', email: 'carol@test.com', password: 'Password1' });
    const res = await request(app).post('/api/auth/login').send({ email: 'carol@test.com', password: 'Password1' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('rejects login with wrong password', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Dave', email: 'dave@test.com', password: 'Password1' });
    const res = await request(app).post('/api/auth/login').send({ email: 'dave@test.com', password: 'WrongPass1' });
    expect(res.status).toBe(401);
  });

  it('returns 400 for weak password on register', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Eve', email: 'eve@test.com', password: 'abc' });
    expect(res.status).toBe(400);
  });
});

describe('Tasks', () => {
  let token;
  let userId;

  beforeEach(async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Frank',
      email: 'frank@test.com',
      password: 'Password1',
    });
    token = res.body.token;
    userId = res.body.user.id;
  });

  it('creates a task', async () => {
    const res = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: 'My Task', priority: 'high' });
    expect(res.status).toBe(201);
    expect(res.body.task.title).toBe('My Task');
  });

  it('lists tasks for owner only', async () => {
    await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: 'Task A' });
    await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: 'Task B' });
    const res = await request(app).get('/api/tasks').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.tasks.length).toBe(2);
  });

  it('updates a task', async () => {
    const createRes = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: 'Old' });
    const id = createRes.body.task._id;
    const res = await request(app).patch(`/api/tasks/${id}`).set('Authorization', `Bearer ${token}`).send({ title: 'New', status: 'done' });
    expect(res.status).toBe(200);
    expect(res.body.task.title).toBe('New');
    expect(res.body.task.status).toBe('done');
  });

  it('deletes a task', async () => {
    const createRes = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: 'ToDelete' });
    const id = createRes.body.task._id;
    const res = await request(app).delete(`/api/tasks/${id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    const list = await request(app).get('/api/tasks').set('Authorization', `Bearer ${token}`);
    expect(list.body.tasks.length).toBe(0);
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
  });

  it('returns 403 when accessing another user task', async () => {
    const createRes = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: 'Private' });
    const id = createRes.body.task._id;

    // Register second user
    const res2 = await request(app).post('/api/auth/register').send({ name: 'Grace', email: 'grace@test.com', password: 'Password1' });
    const token2 = res2.body.token;

    const res = await request(app).get(`/api/tasks/${id}`).set('Authorization', `Bearer ${token2}`);
    expect(res.status).toBe(403);
  });
});
