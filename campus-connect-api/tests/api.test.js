
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app.js';

describe('CampusConnect API', () => {
  it('should return API running message', async () => {
    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: 'CampusConnect API is running'
    });
  });

  it('should return 404 for an unknown route', async () => {
    const response = await request(app).get('/unknown-route');

    expect(response.status).toBe(404);
    expect(response.body.error).toBeDefined();
  });

it('should reject an invalid event ID', async () => {
  const response = await request(app).get('/events/abc');

  expect(response.status).toBe(404);
  expect(response.body).toEqual({
    error: 'Event not found'
  });
});

});
