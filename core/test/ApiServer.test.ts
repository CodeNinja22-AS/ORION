import { ApiServer } from '../src/api/ApiServer';
import supertest from 'supertest';

describe('ApiServer', () => {
  let api: ApiServer;
  
  beforeAll(async () => {
    api = new ApiServer();
    await api.start(3005);
  });

  afterAll(async () => {
    await api.stop();
  });

  it('should return 200 OK for /api/v1/health', async () => {
    const res = await supertest('http://localhost:3005').get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('should return 401 Unauthorized for protected route /workspaces without token', async () => {
    const res = await supertest('http://localhost:3005').get('/api/v1/workspaces');
    expect(res.status).toBe(401);
  });
});
