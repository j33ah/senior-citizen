const request = require('supertest');
const { app } = require('../server');
const mongoose = require('mongoose');

let token = '';

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/senior_citizen_test', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  // Register and login user to get token
  await request(app)
    .post('/api/auth/register')
    .send({
      email: 'healthuser@example.com',
      password: 'password123',
      firstName: 'Health',
      lastName: 'User',
      role: 'senior'
    });

  const res = await request(app)
    .post('/api/auth/login')
    .send({
      email: 'healthuser@example.com',
      password: 'password123'
    });

  token = res.body.token;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('Health API', () => {
  let recordId = '';

  it('should create a health record', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'vitals',
        vitals: {
          bloodPressure: { systolic: 120, diastolic: 80 },
          heartRate: 70,
          temperature: 98.6
        }
      });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('_id');
    recordId = res.body._id;
  });

  it('should get health records', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should get a specific health record', async () => {
    const res = await request(app)
      .get(`/api/health/${recordId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('_id', recordId);
  });

  it('should update a health record', async () => {
    const res = await request(app)
      .put(`/api/health/${recordId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ notes: 'Updated notes' });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('notes', 'Updated notes');
  });

  it('should delete a health record', async () => {
    const res = await request(app)
      .delete(`/api/health/${recordId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('message', 'Health record deleted');
  });
});
