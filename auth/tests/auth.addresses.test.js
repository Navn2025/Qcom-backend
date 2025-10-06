const request=require('supertest');
const mongoose=require('mongoose');
const {setupDB, teardownDB}=require('./setupTestDB');
const app=require('../src/app');
const User=require('../src/models/user.model');
describe('/api/auth/login', () =>
{

    it('should delete an address for the logged-in user', async () =>
    {
        // Register and login
        await request(app)
            .post('/api/auth/register')
            .send({
                username: 'deleteaddressuser',
                email: 'deleteaddressuser@example.com',
                password: 'TestPass123',
                fullName: {firstName: 'Delete', lastName: 'User'}
            });
        const loginRes=await request(app)
            .post('/api/auth/login')
            .send({
                email: 'deleteaddressuser@example.com',
                password: 'TestPass123'
            });
        expect(loginRes.statusCode).toBe(200);
        const cookies=loginRes.headers['set-cookie'];
        expect(cookies).toBeDefined();
        // Add address
        const postRes=await request(app)
            .post('/api/auth/users/me/addresses')
            .set('Cookie', cookies)
            .send({
                street: '789 Delete St',
                city: 'Gonecity',
                state: 'DL',
                zip: '99999',
                country: 'GoneLand',
                phone: 5555555555,
                isDefault: false
            });
        expect(postRes.statusCode).toBe(201);
        const addressId=postRes.body.address._id;
        // Delete address
        const delRes=await request(app)
            .delete(`/api/auth/users/me/addresses/${addressId}`)
            .set('Cookie', cookies)
            .send();
        expect([200, 204]).toContain(delRes.statusCode);
        // Get addresses and check the address is gone
        const getRes=await request(app)
            .get('/api/auth/users/me/addresses')
            .set('Cookie', cookies)
            .send();
        expect(getRes.statusCode).toBe(200);
        expect(getRes.body.addresses.every(addr => addr._id!==addressId)).toBe(true);
    });

    it('should return 404 when deleting a non-existent address', async () =>
    {
        await request(app)
            .post('/api/auth/register')
            .send({
                username: 'nonexistentdel',
                email: 'nonexistentdel@example.com',
                password: 'TestPass123',
                fullName: {firstName: 'Non', lastName: 'Existent'}
            });
        const loginRes=await request(app)
            .post('/api/auth/login')
            .send({
                email: 'nonexistentdel@example.com',
                password: 'TestPass123'
            });
        const cookies=loginRes.headers['set-cookie'];
        // Try to delete a random addressId
        const fakeId=new mongoose.Types.ObjectId();
        const delRes=await request(app)
            .delete(`/api/auth/users/me/addresses/${fakeId}`)
            .set('Cookie', cookies)
            .send();
        expect(delRes.statusCode).toBe(404);
    });

    it('should not allow unauthenticated user to delete address', async () =>
    {
        const fakeId=new mongoose.Types.ObjectId();
        const delRes=await request(app)
            .delete(`/api/auth/users/me/addresses/${fakeId}`)
            .send();
        expect(delRes.statusCode).toBe(401);
    });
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

    it('should get all the addresses for the logged-in user', async () =>
    {
        // Register user
        await request(app)
            .post('/api/auth/register')
            .send({
                username: 'addressuser',
                email: 'addressuser@example.com',
                password: 'TestPass123',
                fullName: {firstName: 'Address', lastName: 'User'}
            });
        // Add address to user
        await User.updateOne(
            {email: 'addressuser@example.com'},
            {
                $push: {
                    addresses: {
                        street: '123 Main St',
                        city: 'Testville',
                        state: 'TS',
                        zip: '12345',
                        country: 'Testland',
                        phone: 7894561230,
                        isDefault: true
                    }
                }
            }
        );
        // Login user
        const loginRes=await request(app)
            .post('/api/auth/login')
            .send({
                email: 'addressuser@example.com',
                password: 'TestPass123'
            });
        expect(loginRes.statusCode).toBe(200);
        const cookies=loginRes.headers['set-cookie'];
        expect(cookies).toBeDefined();
        // Get addresses
        const res=await request(app)
            .get('/api/auth/users/me/addresses')
            .set('Cookie', cookies)
            .send();
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty('addresses');
        expect(Array.isArray(res.body.addresses)).toBe(true);
        expect(res.body.addresses.length).toBeGreaterThan(0);
        expect(res.body.addresses[0]).toMatchObject({
            street: '123 Main St',
            city: 'Testville',
            state: 'TS',
            zip: '12345',
            country: 'Testland'
        });
    });

    it('should add a new address for the logged-in user', async () =>
    {
        // Register and login
        await request(app)
            .post('/api/auth/register')
            .send({
                username: 'postaddressuser',
                email: 'postaddressuser@example.com',
                password: 'TestPass123',
                fullName: {firstName: 'Post', lastName: 'User'}
            });
        const loginRes=await request(app)
            .post('/api/auth/login')
            .send({
                email: 'postaddressuser@example.com',
                password: 'TestPass123'
            });
        expect(loginRes.statusCode).toBe(200);
        const cookies=loginRes.headers['set-cookie'];
        expect(cookies).toBeDefined();
        // Add address
        const postRes=await request(app)
            .post('/api/auth/users/me/addresses')
            .set('Cookie', cookies)
            .send({
                street: '456 Side St',
                city: 'Newcity',
                state: 'TS',
                zip: '67890',
                country: 'Newland',
                phone: 1234567890,
                isDefault: false
            });
        console.log('POST address response:', postRes.body);
        expect(postRes.statusCode).toBe(201);
        expect(postRes.body).toHaveProperty('address');
        expect(postRes.body.address).toMatchObject({
            street: '456 Side St',
            city: 'Newcity',
            zip: '67890',
            country: 'Newland',
            phone: 1234567890,
            isDefault: false
        });
        // Get addresses and check the new one exists
        const getRes=await request(app)
            .get('/api/auth/users/me/addresses')
            .set('Cookie', cookies)
            .send();
        expect(getRes.statusCode).toBe(200);
        expect(getRes.body.addresses.some(addr => addr.street==='456 Side St')).toBe(true);
    });

    it('should fail to add address with missing required fields', async () =>
    {
        // Register and login
        await request(app)
            .post('/api/auth/register')
            .send({
                username: 'failaddressuser',
                email: 'failaddressuser@example.com',
                password: 'TestPass123',
                fullName: {firstName: 'Fail', lastName: 'User'}
            });
        const loginRes=await request(app)
            .post('/api/auth/login')
            .send({
                email: 'failaddressuser@example.com',
                password: 'TestPass123'
            });
        expect(loginRes.statusCode).toBe(200);
        const cookies=loginRes.headers['set-cookie'];
        expect(cookies).toBeDefined();
        // Try to add address with missing street
        const postRes=await request(app)
            .post('/api/auth/users/me/addresses')
            .set('Cookie', cookies)
            .send({
                city: 'NoStreet',
                zip: '00000',
                country: 'Nowhere'
            });
        // Should fail with 400 or 422 depending on your validation
        expect([400, 422]).toContain(postRes.statusCode);
    });

    it('should fail to get addresses if not authenticated', async () =>
    {
        const res=await request(app)
            .get('/api/auth/users/me/addresses')
            .send();
        expect(res.statusCode).toBe(401);
    });



});