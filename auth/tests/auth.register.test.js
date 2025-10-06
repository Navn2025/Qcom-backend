const request=require('supertest');
const mongoose=require('mongoose');
const {setupDB, teardownDB}=require('./setupTestDB');
const app=require('../src/app');
const User=require('../src/models/user.model');

describe('/api/auth/register', () =>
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

    it('should register a new user', async () =>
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
        expect(res.body).toHaveProperty('user');
        expect(res.body.user).toHaveProperty('email', 'testuser5@example.com');

        const user=await User.findOne({email: 'testuser5@example.com'});
        expect(user).not.toBeNull();
    });

    it('should fail if required fields are missing', async () =>
    {
        const res=await request(app)
            .post('/api/auth/register')
            .send({email: 'missing@example.com', password: 'TestPass123'});
        expect(res.statusCode).toBe(400);
        expect(res.body).toHaveProperty('errors');
        expect(Array.isArray(res.body.errors)).toBe(true);
    });

    it('should fail if email is invalid', async () =>
    {
        const res=await request(app)
            .post('/api/auth/register')
            .send({
                username: 'bademail',
                email: 'not-an-email',
                password: 'TestPass123',
                fullName: {firstName: 'Bad', lastName: 'Email'}
            });
        expect(res.statusCode).toBe(400);
        expect(res.body).toHaveProperty('errors');
        expect(Array.isArray(res.body.errors)).toBe(true);
    });

    it('should fail if password is too weak', async () =>
    {
        const res=await request(app)
            .post('/api/auth/register')
            .send({
                username: 'weakpass',
                email: 'weakpass@example.com',
                password: '123',
                fullName: {firstName: 'Weak', lastName: 'Pass'}
            });
        expect(res.statusCode).toBe(400);
        expect(res.body).toHaveProperty('errors');
        expect(Array.isArray(res.body.errors)).toBe(true);
    });

    it('should fail if email already exists', async () =>
    {
        // Register first user
        await request(app)
            .post('/api/auth/register')
            .send({
                username: 'dupeuser',
                email: 'dupe@example.com',
                password: 'TestPass123',
                fullName: {firstName: 'Dupe', lastName: 'User'}
            });
        // Try to register again with same email
        const res=await request(app)
            .post('/api/auth/register')
            .send({
                username: 'dupeuser2',
                email: 'dupe@example.com',
                password: 'TestPass123',
                fullName: {firstName: 'Dupe', lastName: 'User2'}
            });
        expect(res.statusCode).toBe(409);
        expect(res.body).toHaveProperty('message');
        expect(typeof res.body.message).toBe('string');
    });

    it('should fail if fullName is not an object', async () =>
    {
        const res=await request(app)
            .post('/api/auth/register')
            .send({
                username: 'badfullname',
                email: 'badfullname@example.com',
                password: 'TestPass123',
                fullName: 'NotAnObject'
            });
        expect(res.statusCode).toBe(400);
        expect(res.body).toHaveProperty('errors');
        expect(Array.isArray(res.body.errors)).toBe(true);
    });

});
