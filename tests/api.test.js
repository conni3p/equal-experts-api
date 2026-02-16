const request = require('supertest');
const express = require('express');
const routes = require('../src/routes');
const errorHandler = require('../src/middleware/errorHandler');

const app = express();
app.use(express.json());
app.use('/', routes);
app.use(errorHandler);

describe('GitHub Gists API Endpoints', () => {
  describe('GET /health', () => {
    it('should return healthy status', async () => {
      const response = await request(app)
        .get('/health')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toEqual({ status: 'healthy' });
    });
  });

  describe('GET /:username', () => {
    it('should successfully retrieve gists for octocat user', async () => {
      const response = await request(app)
        .get('/octocat')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body).toHaveProperty('username', 'octocat');
      expect(response.body).toHaveProperty('gists_count');
      expect(response.body).toHaveProperty('gists');
      expect(Array.isArray(response.body.gists)).toBe(true);
      expect(response.body.gists_count).toBe(response.body.gists.length);
      expect(response.body.gists_count).toBeGreaterThan(0);

      const firstGist = response.body.gists[0];
      expect(firstGist).toHaveProperty('id');
      expect(firstGist).toHaveProperty('description');
      expect(firstGist).toHaveProperty('url');
      expect(firstGist).toHaveProperty('created_at');
      expect(firstGist).toHaveProperty('files');
    }, 15000);

    it('should return 404 for non-existent user', async () => {
      const response = await request(app)
        .get('/thisuserdoesnotexist123456789xyz')
        .expect('Content-Type', /json/)
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('not found');
    }, 15000);

  });
});
