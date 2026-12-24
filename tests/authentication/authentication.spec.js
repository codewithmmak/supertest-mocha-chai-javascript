import { expect } from 'chai';
import { ApiClient, AuthService, environment } from '../../src/index.js';

describe('Restful Booker - Authentication API', function () {
  this.timeout(10000);

  const authService = new AuthService(new ApiClient());

  it('should issue a token for valid credentials', async function () {
    const response = await authService.createToken(environment.credentials);

    expect(response.status).to.equal(200);
    expect(response.body).to.have.property('token').that.is.a('string').and.is.not.empty;
  });

  it('should not issue a token for invalid credentials', async function () {
    const response = await authService.createToken({
      username: 'invalid-user',
      password: 'invalid-password'
    });

    expect(response.status).to.equal(200);
    expect(response.body).not.to.have.property('token');
    expect(response.body).to.have.property('reason').that.is.a('string');
  });
});
