const request = require('supertest');
const app = require('../app');
const User = require('../models/User');

describe('User Routes', () => {
    let token;

    const userPayload = {
        username: 'testuser_profile',
        email: 'test_profile@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
        phoneNumber: '0987654321',
        country: 'TestCountry',
        city: 'TestCity'
    };

    beforeEach(async () => {
        // Clean up before each test
        await User.deleteMany({});

        // Register a user
        await request(app)
            .post('/api/auth/register')
            .send(userPayload);

        // Login to get token
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: userPayload.email,
                password: userPayload.password
            });

        token = res.body.accessToken;
    });

    it('should get user profile', async () => {
        const res = await request(app)
            .get('/api/users/profile') // Assuming this route exists, checking user routes next
            .set('Authorization', `Bearer ${token}`);

        if (res.statusCode !== 200) {
            console.log("Profile Error:", res.body);
        }
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('email', userPayload.email);
    });
});
