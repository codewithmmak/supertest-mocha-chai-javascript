import { expect } from 'chai';
import { AuthService } from '../../src/services/auth.service.js';

describe('AuthService', function () {
  it('sends the supplied credentials to the authentication endpoint', async function () {
    const calls = [];
    const client = {
      post: (...args) => {
        calls.push(args);
        return Promise.resolve({ status: 200, body: { token: 'sample-token' } });
      }
    };
    const service = new AuthService(client);
    const credentials = { username: 'admin', password: 'password123' };

    const response = await service.createToken(credentials);

    expect(calls).to.deep.equal([['/auth', credentials]]);
    expect(response).to.deep.equal({ status: 200, body: { token: 'sample-token' } });
  });
});
