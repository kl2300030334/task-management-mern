process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-at-least-32-characters-long';

import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from './src/app.js';

const mongoServer = await MongoMemoryServer.create();
await mongoose.connect(mongoServer.getUri());
const app = createApp();
const email = 'smoke@test.com';

const reg = await request(app).post('/api/auth/register').send({ name: 'Smoke', email, password: 'Password1' });
console.log('register:', reg.status, reg.body.user?.email, 'token:', Boolean(reg.body.token));

const login = await request(app).post('/api/auth/login').send({ email, password: 'Password1' });
console.log('login:', login.status, 'token:', Boolean(login.body.token));

const token = login.body.token;
const created = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: 'Smoke task', priority: 'high' });
console.log('create task:', created.status, created.body.task?.title);

const list = await request(app).get('/api/tasks').set('Authorization', `Bearer ${token}`);
console.log('list tasks:', list.status, 'count:', list.body.tasks?.length);

const noAuth = await request(app).get('/api/tasks');
console.log('no-auth list:', noAuth.status, '(expect 401)');

await mongoose.disconnect();
await mongoServer.stop();
console.log('SMOKE OK');
