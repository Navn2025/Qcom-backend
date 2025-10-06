const request=require('supertest');
const mongoose=require('mongoose');
const {setupDB, teardownDB}=require('./setupTestDB');
const app=require('../src/app');
const User=require('../src/models/user.model');
describe('/api/auth/login', () =>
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

    it('registers a new user', async () =>
    {
        const res=await request(app)
            .post('/api/auth/register')
            .send({
                username: 'testuser5',
                email: 'testuser5@example.com',
                password: 'TestPass123',
                fullName: {
                    firstName: 'Test',
                    lastName: 'User'
                }
            });
        expect(res.statusCode).toBe(201);
        expect(res.body.user).toHaveProperty('email', 'testuser5@example.com');
        const user=await User.findOne({email: 'testuser5@example.com'});
        expect(user).not.toBeNull();
    });

    it('login user', async () =>
    {
        // Register user first
        await request(app)
            .post('/api/auth/register')
            .send({
                username: 'testuser5',
                email: 'testuser5@example.com',
                password: 'TestPass123',
                fullName: {
                    firstName: 'Test',
                    lastName: 'User'
                }
            });
        // Now login
        const res=await request(app)
            .post('/api/auth/login')
            .send({
                email: 'testuser5@example.com',
                password: 'TestPass123',
            });
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('user');
        expect(res.body).toHaveProperty('message');
    });

    it('should not login with wrong password', async () =>
    {
        const res=await request(app)
            .post('/api/auth/login')
            .send({
                email: 'testuser5@example.com',
                password: 'WrongPassword',
            });
        expect(res.statusCode).toBe(401);
        expect(res.body).toHaveProperty('message', 'invalid credentials');
    });

    it('should not login with non-existent email', async () =>
    {
        const res=await request(app)
            .post('/api/auth/login')
            .send({
                email: 'notfound@example.com',
                password: 'TestPass123',
            });
        expect(res.statusCode).toBe(401);
        expect(res.body).toHaveProperty('message', 'invalid credentials');
    });

    it('should not register with missing fields', async () =>
    {
        const res=await request(app)
            .post('/api/auth/register')
            .send({
                email: 'missing@example.com',
                password: 'TestPass123',
            });
        expect(res.statusCode).toBe(400);
        expect(res.body).toHaveProperty('errors');
        expect(Array.isArray(res.body.errors)).toBe(true);
    });

    it('should not register with duplicate email', async () =>
    {
        // Register once
        await request(app)
            .post('/api/auth/register')
            .send({
                username: 'testuser6',
                email: 'duplicate@example.com',
                password: 'TestPass123',
                fullName: {
                    firstName: 'Test',
                    lastName: 'User'
                }
            });
        // Try to register again with same email
        const res=await request(app)
            .post('/api/auth/register')
            .send({
                username: 'testuser7',
                email: 'duplicate@example.com',
                password: 'TestPass123',
                fullName: {
                    firstName: 'Test',
                    lastName: 'User'
                }
            });
        expect(res.statusCode).toBe(409);
        expect(res.body).toHaveProperty('message', 'Username or email already exists');
    });

});