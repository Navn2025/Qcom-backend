const request=require('supertest');
const mongoose=require('mongoose');
const {setupDB, teardownDB}=require('./setupTestDB');
const app=require('../src/app');
const User=require('../src/models/user.model');

describe('/api/auth/logout', () =>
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

    it('should logout a logged-in user and clear the cookie', async () =>
    {
        // Register and login to get token
        await request(app)
            .post('/api/auth/register')
            .send({
                username: 'logoutuser',
                email: 'logoutuser@example.com',
                password: 'TestPass123',
                fullName: {firstName: 'Logout', lastName: 'User'}
            });
        const loginRes=await request(app)
            .post('/api/auth/login')
            .send({
                email: 'logoutuser@example.com',
                password: 'TestPass123'
            });
        expect(loginRes.statusCode).toBe(200);
        const cookies=loginRes.headers['set-cookie'];
        expect(cookies).toBeDefined();
        // Logout
        const logoutRes=await request(app)
            .post('/api/auth/logout')
            .set('Cookie', cookies)
            .send();
        expect(logoutRes.statusCode).toBe(200);
        expect(logoutRes.body).toHaveProperty('message', 'logged out successfully');
        // Should clear the cookie
        const logoutSetCookie=logoutRes.headers['set-cookie'];
        expect(logoutSetCookie&&logoutSetCookie.join(';').includes('token=')).toBe(true);
    });

    it('should fail to logout if not authenticated', async () =>
    {
        const res=await request(app)
            .post('/api/auth/logout')
            .send();
        expect(res.statusCode).toBe(401);
        expect(res.body).toHaveProperty('message');
    });
});
