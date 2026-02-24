const request = require('supertest');
const app = require('../app'); // Adjust the path according to your project structure

describe('Auth Routes', () => {
  // Helper function to create a user for login tests
  const createUser = async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
        phoneNumber: '1234567890',
        country: 'TestCountry',
        city: 'TestCity'
      });
  };

  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
        phoneNumber: '1234567890',
        country: 'TestCountry',
        city: 'TestCity'
      });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('message');
  });

  it('should log in a user', async () => {
    // Ensure the user is registered before login test
    await createUser();

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123',
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('accessToken');
  });
});
