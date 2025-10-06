const request=require('supertest');
const mongoose=require('mongoose');
const {setupDB, teardownDB}=require('./setupTestDB');
const app=require('../src/app');
const User=require('../src/models/user.model');

describe('/auth/me', () =>
{
    beforeAll(async () =>
    {
        await setupDB();
    });

    afterAll(async () =>
    {
        await teardownDB();
    });

    afterEach(async () =>
    {
        await User.deleteMany({});
    });

    it('should return current user with valid token', async () =>
    {
        // Register and login to get token
        await request(app)
            .post('/api/auth/register')
            .send({
                username: 'meuser',
                email: 'meuser@example.com',
                password: 'TestPass123',
                fullName: {firstName: 'Me', lastName: 'User'}
            });
        const loginRes=await request(app)
            .post('/api/auth/login')
            .send({
                email: 'meuser@example.com',
                password: 'TestPass123'
            });
        expect(loginRes.statusCode).toBe(200);
        // Get token from cookie
        const cookies=loginRes.headers['set-cookie'];
        expect(cookies).toBeDefined();
        // Call /api/auth/me with cookie (GET)
        const meRes=await request(app)
            .get('/api/auth/me')
            .set('Cookie', cookies)
            .send();
        expect(meRes.statusCode).toBe(200);
        expect(meRes.body).toHaveProperty('user');
        expect(meRes.body.user).toHaveProperty('email', 'meuser@example.com');
    });

    it('should fail without token', async () =>
    {
        const res=await request(app)
            .get('/api/auth/me')
            .send();
        expect(res.statusCode).toBe(401);
        expect(res.body).toHaveProperty('message');
    });
});
