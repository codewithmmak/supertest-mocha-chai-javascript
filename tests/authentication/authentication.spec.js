import { expect } from 'chai';
import request from 'supertest';

const baseUrl = process.env.RESTFUL_BOOKER_BASE_URL || 'https://restful-booker.herokuapp.com';
const username = process.env.RESTFUL_BOOKER_USERNAME || 'admin';
const password = process.env.RESTFUL_BOOKER_PASSWORD || 'password123';

describe('Restful Booker - Authentication API', function () {
  this.timeout(10000);

  it('should issue a token for valid credentials', async function () {
    const response = await request(baseUrl)
      .post('/auth')
      .send({ username, password });

    expect(response.status).to.equal(200);
    expect(response.body).to.have.property('token').that.is.a('string').and.is.not.empty;
  });

  it('should not issue a token for invalid credentials', async function () {
    const response = await request(baseUrl)
      .post('/auth')
      .send({ username: 'invalid-user', password: 'invalid-password' });

    expect(response.status).to.equal(200);
    expect(response.body).not.to.have.property('token');
    expect(response.body).to.have.property('reason').that.is.a('string');
  });
});
