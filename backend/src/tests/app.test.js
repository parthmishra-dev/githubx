const request = require('supertest');
const { createApp } = require('../app');

describe('API Health & Response Standardization', () => {
  let app;

  beforeAll(() => {
    app = createApp();
  });

  it('GET / should return 200 and a standardized success response', async () => {
    const res = await request(app).get('/');
    
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body).toHaveProperty('message', 'GitHub Clone API Running 🚀');
    expect(res.body).toHaveProperty('timestamp');
  });

  it('GET /api/docs should return 301/200 for Swagger UI', async () => {
    const res = await request(app).get('/api/docs');
    expect(res.status).toBeGreaterThanOrEqual(200);
    expect(res.status).toBeLessThan(400);
  });
});
